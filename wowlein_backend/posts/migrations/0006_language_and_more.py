from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
from django.utils.text import slugify


INITIAL_LANGUAGES = [
    "Pulaar",
    "Malinke",
    "Soussou",
    "Wamey",
    "French",
    "English",
]


def seed_languages(apps, schema_editor):
    Language = apps.get_model("posts", "Language")
    for name in INITIAL_LANGUAGES:
        Language.objects.get_or_create(
            slug=slugify(name),
            defaults={"name": name, "description": ""},
        )


def migrate_language_video_data(apps, schema_editor):
    Language = apps.get_model("posts", "Language")
    LanguageVideo = apps.get_model("posts", "LanguageVideo")
    level_map = {
        "intermediate": "daily",
        "advanced": "fluency",
    }

    for video in LanguageVideo.objects.all():
        language_value = (video.language or "").strip()
        language_slug = slugify(language_value) if language_value else ""
        language = None
        if language_slug:
            language = Language.objects.filter(slug=language_slug).first()
        if language is None and language_value:
            language = Language.objects.create(name=language_value, slug=language_slug or slugify(language_value))

        video.language_ref = language
        video.level = level_map.get(video.level, video.level or "beginner")
        if not video.topic:
            video.topic = "general"
        video.save(update_fields=["language_ref", "level", "topic"])


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0002_customuser_role'),
        ('posts', '0005_languagevideo'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='Language',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=100, unique=True)),
                ('slug', models.SlugField(max_length=100, unique=True)),
                ('description', models.TextField(blank=True)),
                ('admin', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='managed_languages', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'ordering': ['name'],
            },
        ),
        migrations.RunPython(seed_languages, migrations.RunPython.noop),
        migrations.RemoveIndex(
            model_name='languagevideo',
            name='posts_langu_languag_c85663_idx',
        ),
        migrations.RenameField(
            model_name='languagevideo',
            old_name='is_public',
            new_name='is_published',
        ),
        migrations.AddField(
            model_name='languagevideo',
            name='duration_seconds',
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='languagevideo',
            name='topic',
            field=models.CharField(default='general', max_length=255),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='languagevideo',
            name='language_ref',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='legacy_videos', to='posts.language'),
        ),
        migrations.RunPython(migrate_language_video_data, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='languagevideo',
            name='level',
            field=models.CharField(choices=[('beginner', 'Beginner'), ('daily', 'Daily'), ('fluency', 'Fluency')], default='beginner', max_length=20),
        ),
        migrations.AlterField(
            model_name='languagevideo',
            name='video_file',
            field=models.FileField(upload_to='videos/'),
        ),
        migrations.RemoveField(
            model_name='languagevideo',
            name='thumbnail',
        ),
        migrations.RemoveField(
            model_name='languagevideo',
            name='language',
        ),
        migrations.RenameField(
            model_name='languagevideo',
            old_name='language_ref',
            new_name='language',
        ),
        migrations.AlterField(
            model_name='languagevideo',
            name='language',
            field=models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='videos', to='posts.language'),
        ),
        migrations.AddIndex(
            model_name='languagevideo',
            index=models.Index(fields=['language', 'is_published', 'created_at'], name='posts_langu_languag_107ccc_idx'),
        ),
    ]
