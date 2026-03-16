from django.db import models
from django.conf import settings


class LanguageQuestionStatus(models.TextChoices):
    OPEN = "open", "Open"
    ANSWERED = "answered", "Answered"
    CLOSED = "closed", "Closed"


class Language(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    admin = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="managed_languages",
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class LanguageQuestion(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="language_questions",
        null=True,
        blank=True,
    )
    source_language = models.CharField(max_length=100)
    target_language = models.CharField(max_length=100)
    text_content = models.TextField(blank=True, null=True)
    audio_file = models.FileField(upload_to="questions/audio/", blank=True, null=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    is_public = models.BooleanField(default=True)
    status = models.CharField(
        max_length=20,
        choices=LanguageQuestionStatus.choices,
        default=LanguageQuestionStatus.OPEN,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["is_public", "created_at"]),
            models.Index(fields=["source_language", "target_language"]),
        ]

    def __str__(self):
        preview = (self.text_content or "").strip()[:20]
        return f"{self.source_language} to {self.target_language}: {preview}"


class LanguageAnswer(models.Model):
    question = models.ForeignKey(
        LanguageQuestion,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="language_answers",
        null=True,
        blank=True,
    )
    audio_file = models.FileField(upload_to="answers/audio/", blank=True, null=True)
    text_explanation = models.TextField(blank=True, null=True)
    votes_count = models.IntegerField(default=0)
    is_best_answer = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_best_answer", "-votes_count", "-created_at"]
        indexes = [
            models.Index(fields=["question", "is_best_answer", "votes_count", "created_at"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"Answer #{self.pk} for question #{self.question_id}"


class LanguageVideoLevel(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    DAILY = "daily", "Daily"
    FLUENCY = "fluency", "Fluency"


class LanguageVideo(models.Model):
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name="videos")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    level = models.CharField(
        max_length=20,
        choices=LanguageVideoLevel.choices,
        default=LanguageVideoLevel.BEGINNER,
    )
    topic = models.CharField(max_length=255)
    video_file = models.FileField(upload_to="videos/")
    duration_seconds = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["language", "is_published", "created_at"]),
        ]

    def __str__(self):
        return f"{self.language.name}: {self.title}"


class VocabularyCategory(models.TextChoices):
    GREETINGS = "greetings", "Greetings"
    DAILY_LIFE = "daily_life", "Daily life"
    FOOD = "food", "Food"
    TRAVEL = "travel", "Travel"
    MARKET = "market", "Market"
    FAMILY = "family", "Family"
    NUMBERS = "numbers", "Numbers"
    EMOTIONS = "emotions", "Emotions"
    WORK = "work", "Work"


class VocabularyLevel(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    ADVANCED = "advanced", "Advanced"


class VocabularyItem(models.Model):
    language = models.CharField(max_length=100)
    native_word = models.CharField(max_length=255)
    translation_word = models.CharField(max_length=255)
    category = models.CharField(max_length=30, choices=VocabularyCategory.choices)
    audio_file = models.FileField(upload_to="vocabulary/audio/", blank=True, null=True)
    image = models.ImageField(upload_to="vocabulary/images/", blank=True, null=True)
    example_native = models.TextField(blank=True)
    example_translation = models.TextField(blank=True)
    example_audio = models.FileField(upload_to="vocabulary/examples/audio/", blank=True, null=True)
    level = models.CharField(
        max_length=20,
        choices=VocabularyLevel.choices,
        default=VocabularyLevel.BEGINNER,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_public = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["language", "is_public", "created_at"]),
            models.Index(fields=["category", "created_at"]),
            models.Index(fields=["level", "created_at"]),
        ]

    def __str__(self):
        return f"{self.language}: {self.native_word} -> {self.translation_word}"


class VocabularyTranslation(models.Model):
    """Stores a translated word + optional example for a specific UI language."""

    vocabulary = models.ForeignKey(
        VocabularyItem,
        on_delete=models.CASCADE,
        related_name="translations",
    )
    interface_language = models.CharField(
        max_length=10,
        help_text="ISO 639-1 code, e.g. 'en', 'fr', 'de', 'ar', 'pt'",
        db_index=True,
    )
    translated_word = models.CharField(max_length=255)
    example_translation = models.TextField(blank=True)

    class Meta:
        ordering = ["interface_language"]
        unique_together = [("vocabulary", "interface_language")]
        indexes = [models.Index(fields=["interface_language"]) ]

    def __str__(self):
        return f"{self.vocabulary.native_word} [{self.interface_language}] = {self.translated_word}"


class Lesson(models.Model):
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name="lessons")
    slug = models.SlugField(max_length=140, unique=True)
    order = models.PositiveIntegerField(default=1)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [models.Index(fields=["language", "is_published", "order"])]

    def __str__(self):
        return f"{self.language.name} lesson #{self.order}"


class LessonContent(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="contents")
    interface_language = models.CharField(max_length=10, db_index=True)
    title = models.CharField(max_length=200)
    description = models.TextField()
    cultural_note = models.TextField(blank=True)

    class Meta:
        ordering = ["interface_language"]
        unique_together = [("lesson", "interface_language")]
        indexes = [models.Index(fields=["interface_language"])]

    def __str__(self):
        return f"{self.lesson.slug} [{self.interface_language}]"


class Quiz(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="quizzes")
    order = models.PositiveIntegerField(default=1)
    correct_option = models.CharField(max_length=1, default="a")

    class Meta:
        ordering = ["order", "id"]
        indexes = [models.Index(fields=["lesson", "order"])]

    def __str__(self):
        return f"Quiz {self.lesson.slug} #{self.order}"


class QuizTranslation(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="translations")
    interface_language = models.CharField(max_length=10, db_index=True)
    question_text = models.TextField()
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)

    class Meta:
        ordering = ["interface_language"]
        unique_together = [("quiz", "interface_language")]
        indexes = [models.Index(fields=["interface_language"])]

    def __str__(self):
        return f"Quiz {self.quiz_id} [{self.interface_language}]"


class LanguageProgress(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="language_progress",
        null=True,
        blank=True,
    )
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name="progress_records")
    vocabulary_learned_count = models.IntegerField(default=0)
    lessons_completed_count = models.IntegerField(default=0)
    answers_contributed_count = models.IntegerField(default=0)
    listening_minutes = models.FloatField(default=0)
    current_streak_days = models.IntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        constraints = [
            models.UniqueConstraint(fields=["user", "language"], name="unique_user_language_progress"),
        ]
        indexes = [models.Index(fields=["language", "updated_at"])]

    def __str__(self):
        user_label = self.user_id if self.user_id else "anonymous"
        return f"progress:{user_label}:{self.language.slug}"


class LessonCompletion(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_completions",
        null=True,
        blank=True,
    )
    lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, related_name="completions", null=True, blank=True)
    lesson_identifier = models.CharField(max_length=140)
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name="lesson_completions")
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-completed_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "language", "lesson_identifier"],
                name="unique_user_lesson_completion",
            ),
        ]
        indexes = [models.Index(fields=["language", "completed"])]

    def __str__(self):
        return f"completion:{self.language.slug}:{self.lesson_identifier}"


class VocabularyMastery(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="vocabulary_mastery",
        null=True,
        blank=True,
    )
    vocabulary_item = models.ForeignKey(
        VocabularyItem,
        on_delete=models.CASCADE,
        related_name="mastery_records",
    )
    is_learned = models.BooleanField(default=False)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)
    review_count = models.IntegerField(default=0)

    class Meta:
        ordering = ["-last_reviewed_at"]
        constraints = [
            models.UniqueConstraint(fields=["user", "vocabulary_item"], name="unique_user_vocabulary_mastery"),
        ]
        indexes = [models.Index(fields=["vocabulary_item", "is_learned"])]

    def __str__(self):
        return f"mastery:{self.vocabulary_item_id}:{'learned' if self.is_learned else 'new'}"