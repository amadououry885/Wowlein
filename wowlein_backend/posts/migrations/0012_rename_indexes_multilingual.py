from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0011_multilingual_content_models"),
    ]

    operations = [
        migrations.RenameIndex(
            model_name="lesson",
            new_name="posts_lesso_languag_0518fb_idx",
            old_name="posts_lesson_language_1c2507_idx",
        ),
        migrations.RenameIndex(
            model_name="lessoncontent",
            new_name="posts_lesso_interfa_ff9a27_idx",
            old_name="posts_lesson_interface_118372_idx",
        ),
        migrations.RenameIndex(
            model_name="quiz",
            new_name="posts_quiz_lesson__c6e002_idx",
            old_name="posts_quiz_lesson_02f5bb_idx",
        ),
        migrations.RenameIndex(
            model_name="quiztranslation",
            new_name="posts_quizt_interfa_0248e6_idx",
            old_name="posts_quiz_interface_f1bf75_idx",
        ),
        migrations.RenameIndex(
            model_name="vocabularytranslation",
            new_name="posts_vocab_interfa_011bfc_idx",
            old_name="posts_vocab_interface_8e97eb_idx",
        ),
    ]
