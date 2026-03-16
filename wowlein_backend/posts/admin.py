from django.contrib import admin
from django.utils.html import format_html
from .models import (
	Language,
	LanguageAnswer,
	LanguageQuestion,
	LanguageVideo,
	Lesson,
	LessonContent,
	LanguageProgress,
	Quiz,
	QuizTranslation,
	LessonCompletion,
	VocabularyItem,
	VocabularyMastery,
	VocabularyTranslation,
)


@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
	list_display = ("id", "name", "slug", "admin")
	search_fields = ("name", "slug", "description")


@admin.register(LanguageQuestion)
class LanguageQuestionAdmin(admin.ModelAdmin):
	list_display = ("id", "source_language", "target_language", "is_public", "status", "created_at")
	list_filter = ("is_public", "status", "source_language", "target_language")
	search_fields = ("source_language", "target_language", "text_content")


@admin.register(LanguageAnswer)
class LanguageAnswerAdmin(admin.ModelAdmin):
	list_display = ("id", "question", "user", "is_best_answer", "votes_count", "created_at")
	list_filter = ("is_best_answer", "created_at")
	search_fields = ("text_explanation",)


@admin.register(LanguageVideo)
class LanguageVideoAdmin(admin.ModelAdmin):
	list_display = ("id", "language", "title", "level", "topic", "is_published", "created_at")
	list_filter = ("language", "level", "is_published")
	search_fields = ("language__name", "title", "description", "topic")


class VocabularyTranslationInline(admin.TabularInline):
	model = VocabularyTranslation
	extra = 3
	fields = ("interface_language", "translated_word", "example_translation")
	verbose_name = "Translation"
	verbose_name_plural = "Translations (per UI language)"


class LessonContentInline(admin.TabularInline):
	model = LessonContent
	extra = 2
	fields = ("interface_language", "title", "description", "cultural_note")


class QuizInline(admin.TabularInline):
	model = Quiz
	extra = 1
	fields = ("order", "correct_option")


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
	list_display = ("id", "language", "slug", "order", "is_published", "created_at")
	list_filter = ("language", "is_published")
	search_fields = ("slug", "language__name")
	inlines = [LessonContentInline, QuizInline]


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
	list_display = ("id", "lesson", "order", "correct_option")
	list_filter = ("lesson__language",)
	search_fields = ("lesson__slug",)


@admin.register(QuizTranslation)
class QuizTranslationAdmin(admin.ModelAdmin):
	list_display = ("id", "quiz", "interface_language")
	list_filter = ("interface_language",)
	search_fields = ("question_text", "quiz__lesson__slug")


@admin.register(LanguageProgress)
class LanguageProgressAdmin(admin.ModelAdmin):
	list_display = (
		"id",
		"user",
		"language",
		"lessons_completed_count",
		"vocabulary_learned_count",
		"answers_contributed_count",
		"listening_minutes",
		"current_streak_days",
		"updated_at",
	)
	list_filter = ("language",)
	search_fields = ("language__name", "language__slug", "user__email")


@admin.register(LessonCompletion)
class LessonCompletionAdmin(admin.ModelAdmin):
	list_display = ("id", "user", "language", "lesson_identifier", "completed", "completed_at")
	list_filter = ("language", "completed")
	search_fields = ("lesson_identifier", "language__name", "user__email")


@admin.register(VocabularyMastery)
class VocabularyMasteryAdmin(admin.ModelAdmin):
	list_display = ("id", "user", "vocabulary_item", "is_learned", "review_count", "last_reviewed_at")
	list_filter = ("is_learned", "vocabulary_item__language")
	search_fields = ("vocabulary_item__native_word", "user__email")


@admin.register(VocabularyItem)
class VocabularyItemAdmin(admin.ModelAdmin):
	inlines = [VocabularyTranslationInline]
	list_display = ("id", "language", "native_word", "translation_word", "category", "level", "is_public", "created_at")
	list_filter = ("language", "category", "level", "is_public")
	search_fields = ("language", "native_word", "translation_word", "example_native", "example_translation")
	readonly_fields = ("created_at", "image_preview", "audio_preview", "example_audio_preview")
	fieldsets = (
		(
			"Vocabulary Identity",
			{
				"fields": ("language", "native_word", "translation_word", "category", "level", "is_public"),
				"description": "Core card info shown in the vocabulary list.",
			},
		),
		(
			"Pronunciation",
			{
				"fields": ("audio_file", "audio_preview"),
				"description": "Upload short, clear pronunciation audio (1-3 seconds recommended).",
			},
		),
		(
			"Illustration",
			{
				"fields": ("image", "image_preview"),
				"description": "Use simple square icons/illustrations for consistent visual cards.",
			},
		),
		(
			"Example Sentences",
			{
				"fields": ("example_native", "example_translation", "example_audio", "example_audio_preview"),
				"description": "Example audio is optional but improves listening practice.",
			},
		),
		(
			"Metadata",
			{
				"fields": ("created_at",),
			},
		),
	)

	def image_preview(self, obj):
		if not obj or not obj.image:
			return "No image uploaded"
		return format_html('<img src="{}" style="max-height: 120px; border-radius: 10px;" />', obj.image.url)

	image_preview.short_description = "Image preview"

	def audio_preview(self, obj):
		if not obj or not obj.audio_file:
			return "No pronunciation audio uploaded"
		return format_html('<audio controls src="{}" style="width: 260px;"></audio>', obj.audio_file.url)

	audio_preview.short_description = "Pronunciation preview"

	def example_audio_preview(self, obj):
		if not obj or not obj.example_audio:
			return "No example audio uploaded"
		return format_html('<audio controls src="{}" style="width: 260px;"></audio>', obj.example_audio.url)

	example_audio_preview.short_description = "Example audio preview"