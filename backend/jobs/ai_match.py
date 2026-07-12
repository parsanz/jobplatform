"""Demo AI match explanations via Groq (free tier) with offline fallback."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any

from django.conf import settings
from django.core.cache import cache

from jobs.models import Job
from profiles.models import JobSeekerProfile


class AiMatchError(Exception):
    def __init__(self, code: str, message: str):
        self.code = code
        self.message = message
        super().__init__(message)


def _profile_context(profile: JobSeekerProfile) -> dict[str, Any]:
    skills = [
        ps.skill.name_en
        for ps in profile.profile_skills.select_related("skill").all()
    ]
    return {
        "full_name": profile.full_name,
        "headline": profile.headline,
        "location": profile.location,
        "bio": (profile.bio or "")[:600],
        "skills": skills,
    }


def _job_context(job: Job) -> dict[str, Any]:
    skills = [js.skill.name_en for js in job.job_skills.select_related("skill").all()]
    return {
        "title": job.title,
        "company": job.company.name,
        "location": job.location,
        "employment_type": job.employment_type_code,
        "skills": skills,
        "description": (job.description_md or "")[:1200],
    }


def _skill_overlap(profile_skills: list[str], job_skills: list[str]) -> list[str]:
    profile_set = {s.lower() for s in profile_skills}
    return [s for s in job_skills if s.lower() in profile_set]


def _fallback_match(profile_ctx: dict[str, Any], job_ctx: dict[str, Any]) -> dict[str, Any]:
    overlap = _skill_overlap(profile_ctx["skills"], job_ctx["skills"])
    bullets: list[str] = []

    if overlap:
        bullets.append(
            f"مهارت‌های مشترک شما با این آگهی: {', '.join(overlap[:4])}."
        )
    elif profile_ctx["skills"]:
        bullets.append(
            f"مهارت‌های پروفایل شما ({', '.join(profile_ctx['skills'][:3])}) "
            "می‌تواند نقطه شروع خوبی برای این نقش باشد."
        )
    else:
        bullets.append("پروفایل خود را با مهارت‌ها تکمیل کنید تا تطبیق دقیق‌تری ببینید.")

    if profile_ctx["headline"]:
        bullets.append(
            f"عنوان حرفه‌ای شما («{profile_ctx['headline']}») با نقش "
            f"«{job_ctx['title']}» هم‌راستا به نظر می‌رسد."
        )
    else:
        bullets.append(
            f"عنوان آگهی «{job_ctx['title']}» در {job_ctx['company']} با مسیر شغلی شما قابل بررسی است."
        )

    if profile_ctx["location"] and job_ctx["location"]:
        if profile_ctx["location"].lower() in job_ctx["location"].lower() or job_ctx[
            "location"
        ].lower() in profile_ctx["location"].lower():
            bullets.append(f"موقعیت مکانی شما با محل کار ({job_ctx['location']}) هم‌خوانی دارد.")
        else:
            bullets.append(
                f"محل آگهی ({job_ctx['location']}) را با ترجیح مکانی خود ({profile_ctx['location']}) مقایسه کنید."
            )
    else:
        bullets.append("شرح آگهی را بخوانید و نقاط قوت رزومه خود را در درخواست برجسته کنید.")

    summary = (
        f"بر اساس پروفایل فعلی، این فرصت در {job_ctx['company']} "
        "می‌تواند گزینه مناسبی برای بررسی باشد."
    )
    return {
        "summary": summary,
        "bullets": bullets[:4],
        "provider": "fallback",
        "matched_skills": overlap,
    }


def _call_groq(prompt: str) -> dict[str, Any]:
    api_key = getattr(settings, "GROQ_API_KEY", "") or ""
    if not api_key:
        raise AiMatchError("ai_not_configured", "GROQ_API_KEY is not configured.")

    model = getattr(settings, "GROQ_MODEL", "llama-3.1-8b-instant")
    body = {
        "model": model,
        "temperature": 0.3,
        "max_tokens": 500,
        "response_format": {"type": "json_object"},
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a bilingual (Persian primary) career coach for an Iranian job board. "
                    "Return JSON only with keys: summary (string, 1 sentence in Persian), "
                    "bullets (array of 3 short Persian strings explaining fit). "
                    "Be specific, honest, and concise. No markdown."
                ),
            },
            {"role": "user", "content": prompt},
        ],
    }
    request = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")[:300]
        raise AiMatchError("ai_provider_error", f"Groq error: {exc.code} {detail}") from exc
    except urllib.error.URLError as exc:
        raise AiMatchError("ai_provider_error", "Could not reach Groq.") from exc

    try:
        content = payload["choices"][0]["message"]["content"]
        parsed = json.loads(content)
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        raise AiMatchError("ai_parse_error", "AI response was not usable.") from exc

    bullets = parsed.get("bullets") or []
    if not isinstance(bullets, list):
        bullets = []
    bullets = [str(item).strip() for item in bullets if str(item).strip()][:4]
    summary = str(parsed.get("summary") or "").strip()
    if not summary or not bullets:
        raise AiMatchError("ai_parse_error", "AI response was incomplete.")

    return {
        "summary": summary,
        "bullets": bullets,
        "provider": "groq",
    }


def explain_job_match(*, profile: JobSeekerProfile, job: Job) -> dict[str, Any]:
    cache_key = f"ai_match:{profile.user_id}:{job.id}"
    cached = cache.get(cache_key)
    if cached:
        return {**cached, "cached": True}

    profile_ctx = _profile_context(profile)
    job_ctx = _job_context(job)
    overlap = _skill_overlap(profile_ctx["skills"], job_ctx["skills"])

    prompt = (
        "Explain why this job seeker may fit this job.\n\n"
        f"SEEKER:\n{json.dumps(profile_ctx, ensure_ascii=False)}\n\n"
        f"JOB:\n{json.dumps(job_ctx, ensure_ascii=False)}\n\n"
        f"Overlapping skills: {overlap or 'none'}"
    )

    api_key = getattr(settings, "GROQ_API_KEY", "") or ""
    if not api_key:
        result = _fallback_match(profile_ctx, job_ctx)
    else:
        try:
            result = _call_groq(prompt)
            result["matched_skills"] = overlap
        except AiMatchError:
            # Demo resilience: degrade to heuristic if free provider fails
            result = _fallback_match(profile_ctx, job_ctx)

    result["cached"] = False
    cache.set(cache_key, {k: v for k, v in result.items() if k != "cached"}, timeout=3600)
    return result
