from django.db import migrations, models


def migrate_vocabulary_levels(apps, schema_editor):
    VocabularyItem = apps.get_model("posts", "VocabularyItem")
    VocabularyItem.objects.filter(level="daily").update(level="intermediate")


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0007_vocabularyitem"),
    ]

    operations = [
        migrations.RenameField(
            model_name="vocabularyitem",
            old_name="word_native",
            new_name="native_word",
        ),
        migrations.RenameField(
            model_name="vocabularyitem",
            old_name="translation",
            new_name="translation_word",
        ),
        migrations.RenameField(
            model_name="vocabularyitem",
            old_name="example_sentence",
            new_name="example_native",
        ),
        migrations.RenameField(
            model_name="vocabularyitem",
            old_name="difficulty",
            new_name="level",
        ),
        migrations.AddField(
            model_name="vocabularyitem",
            name="example_audio",
            field=models.FileField(blank=True, null=True, upload_to="vocabulary/examples/audio/"),
        ),
        migrations.AddField(
            model_name="vocabularyitem",
            name="example_translation",
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name="vocabularyitem",
            name="image",
            field=models.ImageField(blank=True, null=True, upload_to="vocabulary/images/"),
        ),
        migrations.AlterField(
            model_name="vocabularyitem",
            name="level",
            field=models.CharField(
                choices=[
                    ("beginner", "Beginner"),
                    ("intermediate", "Intermediate"),
                    ("advanced", "Advanced"),
                ],
                default="beginner",
                max_length=20,
            ),
        ),
        migrations.AddIndex(
            model_name="vocabularyitem",
            index=models.Index(fields=["level", "created_at"], name="posts_vocab_level_e8fab4_idx"),
        ),
        migrations.RunPython(migrate_vocabulary_levels, migrations.RunPython.noop),
    ]
