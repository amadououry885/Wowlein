import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0009_rename_posts_vocab_level_e8fab4_idx_posts_vocab_level_88756f_idx"),
    ]

    operations = [
        migrations.CreateModel(
            name="VocabularyTranslation",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "language_code",
                    models.CharField(
                        help_text="ISO 639-1 code, e.g. 'en', 'fr', 'de', 'ar', 'pt'",
                        max_length=10,
                    ),
                ),
                ("translated_word", models.CharField(max_length=255)),
                ("example_translation", models.TextField(blank=True)),
                (
                    "vocabulary",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="translations",
                        to="posts.vocabularyitem",
                    ),
                ),
            ],
            options={
                "ordering": ["language_code"],
                "unique_together": {("vocabulary", "language_code")},
            },
        ),
    ]
