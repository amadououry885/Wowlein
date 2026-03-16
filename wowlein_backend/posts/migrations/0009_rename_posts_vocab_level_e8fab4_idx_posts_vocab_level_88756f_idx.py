from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0008_vocabulary_visual_audio_upgrade"),
    ]

    operations = [
        migrations.RenameIndex(
            model_name="vocabularyitem",
            new_name="posts_vocab_level_88756f_idx",
            old_name="posts_vocab_level_e8fab4_idx",
        ),
    ]
