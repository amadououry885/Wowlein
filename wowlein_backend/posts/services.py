from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from .models import Language, LanguageProgress


EVENT_LESSON_COMPLETED = "lesson_completed"
EVENT_VOCAB_LEARNED = "vocab_learned"
EVENT_ANSWER_POSTED = "answer_posted"
EVENT_AUDIO_LISTENED = "audio_listened"

VALID_PROGRESS_EVENTS = {
    EVENT_LESSON_COMPLETED,
    EVENT_VOCAB_LEARNED,
    EVENT_ANSWER_POSTED,
    EVENT_AUDIO_LISTENED,
}

AUDIO_TRACK_THRESHOLD_SECONDS = 8


def resolve_language(language_value):
    if isinstance(language_value, Language):
        return language_value

    value = (language_value or "").strip()
    if not value:
        return None

    return (
        Language.objects.filter(slug__iexact=value).first()
        or Language.objects.filter(name__iexact=value).first()
    )


def _apply_streak(progress, activity_date):
    if progress.last_activity_date is None:
        progress.current_streak_days = 1
        progress.last_activity_date = activity_date
        return

    if progress.last_activity_date == activity_date:
        return

    if progress.last_activity_date == activity_date - timedelta(days=1):
        progress.current_streak_days = max(1, progress.current_streak_days + 1)
    else:
        progress.current_streak_days = 1

    progress.last_activity_date = activity_date


@transaction.atomic
def update_language_progress(user, language, event_type, listened_seconds=0):
    if event_type not in VALID_PROGRESS_EVENTS:
        raise ValueError(f"Unsupported progress event type: {event_type}")

    resolved_language = resolve_language(language)
    if resolved_language is None:
        raise ValueError("Language not found for progress update")

    progress, _ = LanguageProgress.objects.get_or_create(
        user=user if getattr(user, "is_authenticated", False) else None,
        language=resolved_language,
    )

    if event_type == EVENT_LESSON_COMPLETED:
        progress.lessons_completed_count += 1

    elif event_type == EVENT_VOCAB_LEARNED:
        progress.vocabulary_learned_count += 1

    elif event_type == EVENT_ANSWER_POSTED:
        progress.answers_contributed_count += 1

    elif event_type == EVENT_AUDIO_LISTENED:
        safe_seconds = max(0, float(listened_seconds or 0))
        if safe_seconds >= AUDIO_TRACK_THRESHOLD_SECONDS:
            progress.listening_minutes += safe_seconds / 60.0

    _apply_streak(progress, timezone.localdate())
    progress.save()
    return progress


def get_progress_summary(progress):
    total_lessons = progress.language.lessons.filter(is_published=True).count()
    completion_percent = 0
    if total_lessons > 0:
        completion_percent = min(100, round((progress.lessons_completed_count / total_lessons) * 100))

    return {
        "language": progress.language.slug,
        "language_name": progress.language.name,
        "vocabulary_learned_count": progress.vocabulary_learned_count,
        "lessons_completed_count": progress.lessons_completed_count,
        "answers_contributed_count": progress.answers_contributed_count,
        "listening_minutes": round(progress.listening_minutes, 1),
        "current_streak_days": progress.current_streak_days,
        "last_activity_date": progress.last_activity_date,
        "total_lessons": total_lessons,
        "completion_percent": completion_percent,
    }
