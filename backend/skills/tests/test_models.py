from django.db import IntegrityError
from django.test import TestCase

from skills.models import Skill


class SkillModelTests(TestCase):
    def test_name_en_must_be_unique(self):
        Skill.objects.create(
            name_en="Test Unique Skill",
            name_fa="مهارت تست",
            slug="test-unique-skill",
        )
        with self.assertRaises(IntegrityError):
            Skill.objects.create(
                name_en="Test Unique Skill",
                name_fa="مهارت تست دوم",
                slug="test-unique-skill-alt",
            )
