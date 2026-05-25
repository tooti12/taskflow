import pytest
from rest_framework.test import APIClient
from tasks.models import Task


@pytest.fixture
def api_client() -> APIClient:
    return APIClient()


@pytest.fixture
def task(db) -> Task:
    return Task.objects.create(
        title='Fix login bug',
        description='Users are unable to log in on mobile Safari.',
        status='todo',
    )
