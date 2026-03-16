import logging

from django.conf import settings
from django.db import transaction
from django.db.models import Count, F, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import UserRole

from .models import (
    Language,
    LanguageAnswer,
    LanguageQuestion,
    LanguageQuestionStatus,
    LanguageVideo,
    Lesson,
    LessonContent,
    LessonCompletion,
    Quiz,
    QuizTranslation,
    VocabularyItem,
    VocabularyMastery,
    VocabularyTranslation,
)
from .permissions import IsLanguageAdminOrSuperAdmin
from .services import (
    EVENT_ANSWER_POSTED,
    EVENT_AUDIO_LISTENED,
    EVENT_LESSON_COMPLETED,
    EVENT_VOCAB_LEARNED,
    VALID_PROGRESS_EVENTS,
    get_progress_summary,
    resolve_language,
    update_language_progress,
)
from .serializers import (
    AudioTrackRequestSerializer,
    LanguageProgressSummarySerializer,
    LessonCompleteRequestSerializer,
    LanguageSerializer,
    LanguageAnswerSerializer,
    LanguageQuestionDetailSerializer,
    LanguageQuestionSerializer,
    LanguageVideoSerializer,
    LessonSerializer,
    VocabularyLearnRequestSerializer,
    VocabularyItemSerializer,
)


logger = logging.getLogger(__name__)


class CreateQuestionAPIView(generics.CreateAPIView):
    queryset = LanguageQuestion.objects.select_related("user").annotate(answers_count=Count("answers"))
    serializer_class = LanguageQuestionSerializer
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(
            user=user,
            status=LanguageQuestionStatus.OPEN,
            is_public=True,
        )


class ListQuestionAPIView(generics.ListAPIView):
    serializer_class = LanguageQuestionSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = (
            LanguageQuestion.objects.select_related("user")
            .filter(is_public=True)
            .annotate(answers_count=Count("answers"))
            .order_by("-created_at")
        )
        target_language = (self.request.query_params.get("target_language") or "").strip()
        if target_language:
            queryset = queryset.filter(target_language__iexact=target_language)

        logger.info(
            "ListQuestionAPIView target_language=%r count=%s",
            target_language,
            queryset.count(),
        )
        return queryset


class QuestionCreateView(CreateQuestionAPIView):
    pass


class QuestionListView(ListQuestionAPIView):
    pass


class QuestionDetailView(generics.RetrieveAPIView):
    queryset = LanguageQuestion.objects.select_related("user").annotate(answers_count=Count("answers"))
    serializer_class = LanguageQuestionDetailSerializer
    permission_classes = [AllowAny]


class CreateAnswerAPIView(generics.CreateAPIView):
    serializer_class = LanguageAnswerSerializer
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return LanguageAnswer.objects.select_related("user", "question")

    def perform_create(self, serializer):
        question = get_object_or_404(LanguageQuestion, pk=self.kwargs["pk"], is_public=True)
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(question=question, user=user)
        try:
            update_language_progress(user, question.target_language, EVENT_ANSWER_POSTED)
        except ValueError:
            logger.warning("Skipping answer progress update, language not found: %s", question.target_language)


class ListAnswersAPIView(generics.ListAPIView):
    serializer_class = LanguageAnswerSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        question = get_object_or_404(LanguageQuestion, pk=self.kwargs["pk"], is_public=True)
        return (
            LanguageAnswer.objects.select_related("user", "question")
            .filter(question=question)
            .order_by("-is_best_answer", "-votes_count", "-created_at")
        )


class VoteAnswerAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        answer = get_object_or_404(LanguageAnswer, pk=pk)
        LanguageAnswer.objects.filter(pk=answer.pk).update(votes_count=F("votes_count") + 1)
        answer.refresh_from_db()
        return Response(
            {"id": answer.id, "votes_count": answer.votes_count},
            status=status.HTTP_200_OK,
        )


class MarkBestAnswerAPIView(APIView):
    permission_classes = [AllowAny]

    def patch(self, request, pk):
        answer = get_object_or_404(LanguageAnswer, pk=pk)
        with transaction.atomic():
            LanguageAnswer.objects.filter(question=answer.question, is_best_answer=True).exclude(
                pk=answer.pk
            ).update(is_best_answer=False)
            answer.is_best_answer = True
            answer.save(update_fields=["is_best_answer"])

        serializer = LanguageAnswerSerializer(answer, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class ListLanguageAPIView(generics.ListAPIView):
    queryset = Language.objects.select_related("admin").all().order_by("name")
    serializer_class = LanguageSerializer
    permission_classes = [AllowAny]


class ListLanguageVideoAPIView(generics.ListAPIView):
    serializer_class = LanguageVideoSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = LanguageVideo.objects.select_related("language").filter(is_published=True).order_by("-created_at")
        language = (self.request.query_params.get("language") or "").strip()
        if language:
            queryset = queryset.filter(language__slug__iexact=language)
        return queryset


class LanguageVideoDetailAPIView(generics.RetrieveAPIView):
    queryset = LanguageVideo.objects.select_related("language").filter(is_published=True)
    serializer_class = LanguageVideoSerializer
    permission_classes = [AllowAny]


class CreateLanguageVideoAPIView(generics.CreateAPIView):
    queryset = LanguageVideo.objects.select_related("language").all().order_by("-created_at")
    serializer_class = LanguageVideoSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        user = self.request.user
        language = serializer.validated_data["language"]

        if user.role == UserRole.SUPER_ADMIN or user.is_superuser:
            serializer.save(is_published=True)
            return

        if user.role == UserRole.LANGUAGE_ADMIN and language.admin_id == user.id:
            serializer.save(is_published=True)
            return

        raise PermissionDenied("Only the assigned language admin or a super admin can upload videos.")


class ListVocabularyItemAPIView(generics.ListAPIView):
    serializer_class = VocabularyItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = VocabularyItem.objects.filter(is_public=True).prefetch_related("translations").order_by("-created_at")

        language = (self.request.query_params.get("language") or "").strip()
        if language:
            queryset = queryset.filter(language__iexact=language)

        category = (self.request.query_params.get("category") or "").strip()
        if category:
            queryset = queryset.filter(category__iexact=category)

        level = (self.request.query_params.get("level") or "").strip()
        if level:
            queryset = queryset.filter(level__iexact=level)

        search = (self.request.query_params.get("search") or "").strip()
        if search:
            queryset = queryset.filter(
                Q(native_word__icontains=search)
                | Q(translation_word__icontains=search)
                | Q(category__icontains=search)
            )

        return queryset


class VocabularyItemDetailAPIView(generics.RetrieveAPIView):
    queryset = VocabularyItem.objects.filter(is_public=True).prefetch_related("translations").order_by("-created_at")
    serializer_class = VocabularyItemSerializer
    permission_classes = [AllowAny]


class CreateVocabularyItemAPIView(generics.CreateAPIView):
    queryset = VocabularyItem.objects.all().order_by("-created_at")
    serializer_class = VocabularyItemSerializer
    permission_classes = [IsAuthenticated, IsLanguageAdminOrSuperAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        serializer.save(is_public=True)


class ListLessonAPIView(generics.ListAPIView):
    serializer_class = LessonSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = (
            Lesson.objects.filter(is_published=True)
            .select_related("language")
            .prefetch_related("contents", "quizzes__translations")
            .order_by("order", "id")
        )

        language = (self.request.query_params.get("language") or "").strip()
        if language:
            queryset = queryset.filter(Q(language__slug__iexact=language) | Q(language__name__iexact=language))

        return queryset


class LanguageProgressDetailAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, language):
        resolved_language = resolve_language(language)
        if resolved_language is None:
            return Response({"detail": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user if request.user.is_authenticated else None
        from .models import LanguageProgress

        progress, _ = LanguageProgress.objects.get_or_create(user=user, language=resolved_language)
        payload = get_progress_summary(progress)
        return Response(LanguageProgressSummarySerializer(payload).data, status=status.HTTP_200_OK)


class ProgressLessonCompleteAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LessonCompleteRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        language = resolve_language(serializer.validated_data["language"])
        if language is None:
            return Response({"detail": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        lesson_id = serializer.validated_data["lesson_id"]
        lesson = Lesson.objects.filter(Q(pk=lesson_id) | Q(slug__iexact=lesson_id), language=language).first()

        user = request.user if request.user.is_authenticated else None
        completion, _ = LessonCompletion.objects.get_or_create(
            user=user,
            language=language,
            lesson_identifier=str(lesson_id),
            defaults={"lesson": lesson},
        )

        was_new_completion = not completion.completed
        completion.completed = serializer.validated_data.get("completed", True)
        completion.lesson = lesson
        if completion.completed:
            completion.completed_at = timezone.now()
        completion.save()

        if was_new_completion and completion.completed:
            progress = update_language_progress(user, language, EVENT_LESSON_COMPLETED)
        else:
            from .models import LanguageProgress

            progress, _ = LanguageProgress.objects.get_or_create(user=user, language=language)

        payload = get_progress_summary(progress)
        return Response(LanguageProgressSummarySerializer(payload).data, status=status.HTTP_200_OK)


class ProgressVocabularyLearnAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VocabularyLearnRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        item = get_object_or_404(VocabularyItem, pk=serializer.validated_data["vocabulary_item_id"], is_public=True)
        language = resolve_language(serializer.validated_data.get("language") or item.language)
        if language is None:
            return Response({"detail": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user if request.user.is_authenticated else None
        mastery, _ = VocabularyMastery.objects.get_or_create(
            user=user,
            vocabulary_item=item,
            defaults={"is_learned": False, "review_count": 0},
        )

        was_learned = mastery.is_learned
        mastery.is_learned = serializer.validated_data.get("is_learned", True)
        mastery.review_count += 1
        mastery.last_reviewed_at = timezone.now()
        mastery.save()

        if mastery.is_learned and not was_learned:
            progress = update_language_progress(user, language, EVENT_VOCAB_LEARNED)
        else:
            from .models import LanguageProgress

            progress, _ = LanguageProgress.objects.get_or_create(user=user, language=language)

        payload = get_progress_summary(progress)
        return Response(LanguageProgressSummarySerializer(payload).data, status=status.HTTP_200_OK)


class ProgressAudioTrackAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AudioTrackRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        language = resolve_language(serializer.validated_data["language"])
        if language is None:
            return Response({"detail": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user if request.user.is_authenticated else None
        progress = update_language_progress(
            user,
            language,
            EVENT_AUDIO_LISTENED,
            listened_seconds=serializer.validated_data["listened_seconds"],
        )
        payload = get_progress_summary(progress)
        return Response(LanguageProgressSummarySerializer(payload).data, status=status.HTTP_200_OK)


class DevSeedMockDataAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not settings.DEBUG:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        language_input = (request.data.get("language") or "pulaar").strip() or "pulaar"
        language = resolve_language(language_input)
        if language is None:
            language, _ = Language.objects.get_or_create(
                slug=language_input.lower(),
                defaults={"name": language_input.capitalize()},
            )

        lesson, _ = Lesson.objects.get_or_create(
            slug=f"{language.slug}-welcome",
            defaults={
                "language": language,
                "order": 1,
                "is_published": True,
            },
        )

        LessonContent.objects.get_or_create(
            lesson=lesson,
            interface_language="en",
            defaults={
                "title": "Welcome lesson",
                "description": "Understand greetings and first conversation patterns.",
                "cultural_note": "Greetings are important before requests.",
            },
        )
        LessonContent.objects.get_or_create(
            lesson=lesson,
            interface_language="fr",
            defaults={
                "title": "Lecon de bienvenue",
                "description": "Comprendre les salutations et les premiers echanges.",
                "cultural_note": "Les salutations sont importantes avant toute demande.",
            },
        )

        quiz, _ = Quiz.objects.get_or_create(lesson=lesson, order=1, defaults={"correct_option": "a"})
        QuizTranslation.objects.get_or_create(
            quiz=quiz,
            interface_language="en",
            defaults={
                "question_text": "What does Jam tan typically mean?",
                "option_a": "How are you?",
                "option_b": "Where is the market?",
                "option_c": "Thank you very much",
            },
        )

        vocab_item, _ = VocabularyItem.objects.get_or_create(
            language=language.name,
            native_word="Suudu",
            defaults={
                "translation_word": "House",
                "category": "daily_life",
                "level": "beginner",
                "example_native": "Mi yahii suudu.",
                "example_translation": "I went home.",
                "is_public": True,
            },
        )
        VocabularyTranslation.objects.get_or_create(
            vocabulary=vocab_item,
            interface_language="en",
            defaults={"translated_word": "House", "example_translation": "I went home."},
        )
        VocabularyTranslation.objects.get_or_create(
            vocabulary=vocab_item,
            interface_language="fr",
            defaults={"translated_word": "Maison", "example_translation": "Je vais a la maison."},
        )

        LanguageQuestion.objects.get_or_create(
            source_language="English",
            target_language=language.name,
            text_content="How do I greet politely in this language?",
            defaults={"status": LanguageQuestionStatus.OPEN, "is_public": True},
        )

        return Response(
            {
                "detail": "Mock data seeded.",
                "language": language.slug,
                "counts": {
                    "lessons": Lesson.objects.filter(language=language).count(),
                    "vocabulary": VocabularyItem.objects.filter(language=language.name).count(),
                    "questions": LanguageQuestion.objects.filter(target_language=language.name).count(),
                },
            },
            status=status.HTTP_200_OK,
        )


class DevSimulateProgressAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not settings.DEBUG:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        language_value = (request.data.get("language") or "").strip()
        event_type = (request.data.get("event_type") or "").strip()
        listened_seconds = request.data.get("listened_seconds", 0)

        if event_type not in VALID_PROGRESS_EVENTS:
            return Response(
                {"detail": f"Invalid event_type. Expected one of: {sorted(VALID_PROGRESS_EVENTS)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        language = resolve_language(language_value)
        if language is None:
            return Response({"detail": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user if request.user.is_authenticated else None
        progress = update_language_progress(
            user=user,
            language=language,
            event_type=event_type,
            listened_seconds=listened_seconds,
        )
        payload = get_progress_summary(progress)
        return Response(LanguageProgressSummarySerializer(payload).data, status=status.HTTP_200_OK)