# Generated manually for multilingual interface content support.

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0010_vocabularytranslation"),
    ]

    operations = [
        migrations.RenameField(
            model_name="vocabularytranslation",
            old_name="language_code",
            new_name="interface_language",
        ),
        migrations.AlterField(
            model_name="vocabularytranslation",
            name="interface_language",
            field=models.CharField(
                db_index=True,
                help_text="ISO 639-1 code, e.g. 'en', 'fr', 'de', 'ar', 'pt'",
                max_length=10,
            ),
        ),
        migrations.AlterModelOptions(
            name="vocabularytranslation",
            options={"ordering": ["interface_language"]},
        ),
        migrations.AlterUniqueTogether(
            name="vocabularytranslation",
            unique_together={("vocabulary", "interface_language")},
        ),
        migrations.AddIndex(
            model_name="vocabularytranslation",
            index=models.Index(fields=["interface_language"], name="posts_vocab_interface_8e97eb_idx"),
        ),
        migrations.CreateModel(
            name="Lesson",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("slug", models.SlugField(max_length=140, unique=True)),
                ("order", models.PositiveIntegerField(default=1)),
                ("is_published", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "language",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="lessons", to="posts.language"),
                ),
            ],
            options={
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="LessonContent",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("interface_language", models.CharField(db_index=True, max_length=10)),
                ("title", models.CharField(max_length=200)),
                ("description", models.TextField()),
                ("cultural_note", models.TextField(blank=True)),
                (
                    "lesson",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="contents", to="posts.lesson"),
                ),
            ],
            options={
                "ordering": ["interface_language"],
                "unique_together": {("lesson", "interface_language")},
            },
        ),
        migrations.CreateModel(
            name="Quiz",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("order", models.PositiveIntegerField(default=1)),
                ("correct_option", models.CharField(default="a", max_length=1)),
                (
                    "lesson",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="quizzes", to="posts.lesson"),
                ),
            ],
            options={
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="QuizTranslation",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("interface_language", models.CharField(db_index=True, max_length=10)),
                ("question_text", models.TextField()),
                ("option_a", models.CharField(max_length=200)),
                ("option_b", models.CharField(max_length=200)),
                ("option_c", models.CharField(max_length=200)),
                (
                    "quiz",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="translations", to="posts.quiz"),
                ),
            ],
            options={
                "ordering": ["interface_language"],
                "unique_together": {("quiz", "interface_language")},
            },
        ),
        migrations.AddIndex(
            model_name="lesson",
            index=models.Index(fields=["language", "is_published", "order"], name="posts_lesson_language_1c2507_idx"),
        ),
        migrations.AddIndex(
            model_name="lessoncontent",
            index=models.Index(fields=["interface_language"], name="posts_lesson_interface_118372_idx"),
        ),
        migrations.AddIndex(
            model_name="quiz",
            index=models.Index(fields=["lesson", "order"], name="posts_quiz_lesson_02f5bb_idx"),
        ),
        migrations.AddIndex(
            model_name="quiztranslation",
            index=models.Index(fields=["interface_language"], name="posts_quiz_interface_f1bf75_idx"),
        ),
    ]
