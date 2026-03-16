from rest_framework import serializers

from .models import (
    Language,
    LanguageAnswer,
    LanguageQuestion,
    LanguageVideo,
    Lesson,
    LessonContent,
    Quiz,
    QuizTranslation,
    VocabularyItem,
    VocabularyTranslation,
)


class LanguageSerializer(serializers.ModelSerializer):
    admin_id = serializers.IntegerField(source="admin.id", read_only=True)

    class Meta:
        model = Language
        fields = ("id", "name", "slug", "description", "admin_id")
        read_only_fields = fields


class LanguageQuestionSerializer(serializers.ModelSerializer):
    user_id = serializers.SerializerMethodField()
    audio_file = serializers.FileField(required=False, allow_null=True, use_url=True)
    audio_file_url = serializers.SerializerMethodField()
    answers_count = serializers.SerializerMethodField()

    def get_user_id(self, obj):
        return obj.user_id

    def get_audio_file_url(self, obj):
        if not obj.audio_file:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.audio_file.url
        return request.build_absolute_uri(obj.audio_file.url)

    def get_answers_count(self, obj):
        annotated_count = getattr(obj, "answers_count", None)
        if annotated_count is not None:
            return annotated_count
        return obj.answers.count()

    def validate_source_language(self, value):
        return (value or "").strip()

    def validate_target_language(self, value):
        return (value or "").strip()

    class Meta:
        model = LanguageQuestion
        fields = (
            "id",
            "user_id",
            "source_language",
            "target_language",
            "text_content",
            "audio_file",
            "audio_file_url",
            "duration_seconds",
            "is_public",
            "status",
            "answers_count",
            "created_at",
        )
        read_only_fields = (
            "id",
            "user_id",
            "audio_file_url",
            "is_public",
            "status",
            "answers_count",
            "created_at",
        )


class LanguageQuestionDetailSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()
    audio_file_url = serializers.SerializerMethodField()
    answers_count = serializers.SerializerMethodField()

    def get_user_email(self, obj):
        if obj.user is None:
            return None
        return obj.user.email

    def get_audio_file_url(self, obj):
        if not obj.audio_file:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.audio_file.url
        return request.build_absolute_uri(obj.audio_file.url)

    def get_answers_count(self, obj):
        annotated_count = getattr(obj, "answers_count", None)
        if annotated_count is not None:
            return annotated_count
        return obj.answers.count()

    class Meta:
        model = LanguageQuestion
        fields = (
            "id",
            "user_email",
            "source_language",
            "target_language",
            "text_content",
            "audio_file",
            "audio_file_url",
            "duration_seconds",
            "is_public",
            "status",
            "answers_count",
            "created_at",
        )
        read_only_fields = fields


class LanguageAnswerSerializer(serializers.ModelSerializer):
    user_id = serializers.SerializerMethodField()
    audio_file = serializers.FileField(required=False, allow_null=True, use_url=True)
    audio_file_url = serializers.SerializerMethodField()

    def get_user_id(self, obj):
        return obj.user_id

    def get_audio_file_url(self, obj):
        if not obj.audio_file:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.audio_file.url
        return request.build_absolute_uri(obj.audio_file.url)

    class Meta:
        model = LanguageAnswer
        fields = (
            "id",
            "question",
            "user_id",
            "audio_file",
            "audio_file_url",
            "text_explanation",
            "votes_count",
            "is_best_answer",
            "created_at",
        )
        read_only_fields = (
            "id",
            "question",
            "user_id",
            "audio_file_url",
            "votes_count",
            "is_best_answer",
            "created_at",
        )


class LanguageVideoSerializer(serializers.ModelSerializer):
    language = serializers.SlugRelatedField(slug_field="slug", queryset=Language.objects.all())
    language_name = serializers.CharField(source="language.name", read_only=True)
    video_file_url = serializers.SerializerMethodField()

    def get_video_file_url(self, obj):
        if not obj.video_file:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.video_file.url
        return request.build_absolute_uri(obj.video_file.url)

    class Meta:
        model = LanguageVideo
        fields = (
            "id",
            "language",
            "language_name",
            "title",
            "description",
            "level",
            "topic",
            "video_file",
            "video_file_url",
            "duration_seconds",
            "created_at",
            "is_published",
        )
        read_only_fields = (
            "id",
            "language_name",
            "video_file_url",
            "created_at",
            "is_published",
        )


class VocabularyTranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = VocabularyTranslation
        fields = ("interface_language", "translated_word", "example_translation")
        read_only_fields = fields


class VocabularyItemSerializer(serializers.ModelSerializer):
    audio_file = serializers.FileField(required=False, allow_null=True, use_url=True)
    audio_file_url = serializers.SerializerMethodField()
    image = serializers.ImageField(required=False, allow_null=True, use_url=True)
    image_url = serializers.SerializerMethodField()
    example_audio = serializers.FileField(required=False, allow_null=True, use_url=True)
    example_audio_url = serializers.SerializerMethodField()
    translations = VocabularyTranslationSerializer(many=True, read_only=True)
    active_translation = serializers.SerializerMethodField()
    active_example_translation = serializers.SerializerMethodField()

    def get_audio_file_url(self, obj):
        if not obj.audio_file:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.audio_file.url
        return request.build_absolute_uri(obj.audio_file.url)

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.image.url
        return request.build_absolute_uri(obj.image.url)

    def get_example_audio_url(self, obj):
        if not obj.example_audio:
            return None
        request = self.context.get("request")
        if request is None:
            return obj.example_audio.url
        return request.build_absolute_uri(obj.example_audio.url)

    def _ui_language(self):
        request = self.context.get("request")
        if request is None:
            return "en"
        return (
            request.query_params.get("ui_lang")
            or request.query_params.get("ui_language")
            or "en"
        )

    def get_active_translation(self, obj):
        ui_lang = self._ui_language()
        english_value = None
        for t in obj.translations.all():
            if t.interface_language == ui_lang:
                return t.translated_word
            if t.interface_language == "en":
                english_value = t.translated_word
        if english_value:
            return english_value
        return obj.translation_word

    def get_active_example_translation(self, obj):
        ui_lang = self._ui_language()
        english_value = None
        for t in obj.translations.all():
            if t.interface_language == ui_lang:
                return t.example_translation
            if t.interface_language == "en":
                english_value = t.example_translation
        if english_value:
            return english_value
        return obj.example_translation

    class Meta:
        model = VocabularyItem
        fields = (
            "id",
            "language",
            "native_word",
            "translation_word",
            "category",
            "audio_file",
            "audio_file_url",
            "image",
            "image_url",
            "example_native",
            "example_translation",
            "example_audio",
            "example_audio_url",
            "level",
            "created_at",
            "is_public",
            "translations",
            "active_translation",
            "active_example_translation",
        )
        read_only_fields = (
            "id",
            "audio_file_url",
            "image_url",
            "example_audio_url",
            "created_at",
            "is_public",
            "translations",
            "active_translation",
            "active_example_translation",
        )


class QuizSerializer(serializers.ModelSerializer):
    question_text = serializers.SerializerMethodField()
    option_a = serializers.SerializerMethodField()
    option_b = serializers.SerializerMethodField()
    option_c = serializers.SerializerMethodField()

    def _ui_lang(self):
        request = self.context.get("request")
        if request is None:
            return "en"
        return request.query_params.get("ui_lang") or "en"

    def _pick_translation(self, obj):
        ui_lang = self._ui_lang()
        english = None
        for tr in obj.translations.all():
            if tr.interface_language == ui_lang:
                return tr
            if tr.interface_language == "en":
                english = tr
        return english

    def get_question_text(self, obj):
        tr = self._pick_translation(obj)
        return tr.question_text if tr else ""

    def get_option_a(self, obj):
        tr = self._pick_translation(obj)
        return tr.option_a if tr else ""

    def get_option_b(self, obj):
        tr = self._pick_translation(obj)
        return tr.option_b if tr else ""

    def get_option_c(self, obj):
        tr = self._pick_translation(obj)
        return tr.option_c if tr else ""

    class Meta:
        model = Quiz
        fields = ("id", "order", "question_text", "option_a", "option_b", "option_c")
        read_only_fields = fields


class LessonSerializer(serializers.ModelSerializer):
    language_slug = serializers.CharField(source="language.slug", read_only=True)
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    cultural_note = serializers.SerializerMethodField()
    quizzes = QuizSerializer(many=True, read_only=True)

    def _ui_lang(self):
        request = self.context.get("request")
        if request is None:
            return "en"
        return request.query_params.get("ui_lang") or "en"

    def _pick_content(self, obj):
        ui_lang = self._ui_lang()
        english = None
        for content in obj.contents.all():
            if content.interface_language == ui_lang:
                return content
            if content.interface_language == "en":
                english = content
        return english

    def get_title(self, obj):
        content = self._pick_content(obj)
        return content.title if content else ""

    def get_description(self, obj):
        content = self._pick_content(obj)
        return content.description if content else ""

    def get_cultural_note(self, obj):
        content = self._pick_content(obj)
        return content.cultural_note if content else ""

    class Meta:
        model = Lesson
        fields = (
            "id",
            "language_slug",
            "slug",
            "order",
            "title",
            "description",
            "cultural_note",
            "quizzes",
        )
        read_only_fields = fields


class LanguageProgressSummarySerializer(serializers.Serializer):
    language = serializers.CharField()
    language_name = serializers.CharField()
    vocabulary_learned_count = serializers.IntegerField()
    lessons_completed_count = serializers.IntegerField()
    answers_contributed_count = serializers.IntegerField()
    listening_minutes = serializers.FloatField()
    current_streak_days = serializers.IntegerField()
    last_activity_date = serializers.DateField(allow_null=True)
    total_lessons = serializers.IntegerField()
    completion_percent = serializers.IntegerField()


class LessonCompleteRequestSerializer(serializers.Serializer):
    language = serializers.CharField()
    lesson_id = serializers.CharField()
    completed = serializers.BooleanField(default=True)


class VocabularyLearnRequestSerializer(serializers.Serializer):
    vocabulary_item_id = serializers.IntegerField()
    language = serializers.CharField(required=False, allow_blank=True)
    is_learned = serializers.BooleanField(default=True)


class AudioTrackRequestSerializer(serializers.Serializer):
    language = serializers.CharField()
    listened_seconds = serializers.FloatField(min_value=0)
