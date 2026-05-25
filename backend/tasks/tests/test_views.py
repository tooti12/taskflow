import pytest
from tasks.models import Task


@pytest.mark.django_db
class TestTaskList:
    def test_returns_paginated_list(self, api_client, task):
        response = api_client.get('/api/tasks/')
        assert response.status_code == 200
        assert response.data['count'] == 1
        assert response.data['results'][0]['title'] == task.title

    def test_empty_list(self, api_client, db):
        response = api_client.get('/api/tasks/')
        assert response.status_code == 200
        assert response.data['count'] == 0


@pytest.mark.django_db
class TestTaskCreate:
    def test_creates_task(self, api_client, db):
        payload = {'title': 'New feature', 'description': 'Add dark mode', 'status': 'todo'}
        response = api_client.post('/api/tasks/', payload, format='json')
        assert response.status_code == 201
        assert response.data['title'] == 'New feature'
        assert Task.objects.count() == 1

    def test_title_too_short(self, api_client, db):
        response = api_client.post('/api/tasks/', {'title': 'AB'}, format='json')
        assert response.status_code == 400
        assert 'title' in response.data

    def test_title_strips_whitespace(self, api_client, db):
        response = api_client.post('/api/tasks/', {'title': '  Valid title  '}, format='json')
        assert response.status_code == 201
        assert response.data['title'] == 'Valid title'

    def test_status_defaults_to_todo(self, api_client, db):
        response = api_client.post('/api/tasks/', {'title': 'No status given'}, format='json')
        assert response.status_code == 201
        assert response.data['status'] == 'todo'


@pytest.mark.django_db
class TestTaskUpdate:
    def test_patch_status(self, api_client, task):
        response = api_client.patch(f'/api/tasks/{task.id}/', {'status': 'done'}, format='json')
        assert response.status_code == 200
        assert response.data['status'] == 'done'
        task.refresh_from_db()
        assert task.status == 'done'

    def test_patch_invalid_status(self, api_client, task):
        response = api_client.patch(f'/api/tasks/{task.id}/', {'status': 'invalid'}, format='json')
        assert response.status_code == 400


@pytest.mark.django_db
class TestTaskDelete:
    def test_deletes_task(self, api_client, task):
        response = api_client.delete(f'/api/tasks/{task.id}/')
        assert response.status_code == 204
        assert Task.objects.count() == 0

    def test_delete_nonexistent(self, api_client, db):
        response = api_client.delete('/api/tasks/9999/')
        assert response.status_code == 404
