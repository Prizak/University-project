import os
import sys
import json
import unittest
from unittest.mock import patch

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
import db

class VEMTestCase(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True
        os.environ['ADMIN_TOKEN'] = 'senha-super-secreta'

        if os.path.exists(db.QUEUE_FILE):
            os.remove(db.QUEUE_FILE)

    def tearDown(self):
        if os.path.exists(db.QUEUE_FILE):
            os.remove(db.QUEUE_FILE)

    def test_registrar_falta_campo(self):
        """Testa se a API rejeita payloads incompletos."""
        response = self.app.post('/api/registrar', json={"aluno_nome": "Incompleto"})

        self.assertEqual(response.status_code, 400)
        self.assertIn("Campo ausente", response.json['error'])

    def test_registrar_telefone_invalido(self):
        """Testa se a RN02 (telefone apenas números) é respeitada."""
        payload = {
            "aluno_nome": "João Silva",
            "aluno_telefone": "ABC55119",
            "aluno_matricula": "2026001",
            "aluno_faculdade": "FATEC",
            "aluno_curso": "ADS",
            "lgpd_aceito": True
        }

        response = self.app.post('/api/registrar', json=payload)

        self.assertEqual(response.status_code, 422)
        self.assertIn("apenas números", response.json['error'])

    def test_registrar_sucesso_fallback_offline(self):
        """Testa a RNF03: Resiliência offline quando o banco falha."""
        payload = {
            "aluno_nome": "Ana Teste",
            "aluno_telefone": "5511999999999",
            "aluno_matricula": "2026001",
            "aluno_faculdade": "USP",
            "aluno_curso": "Engenharia",
            "lgpd_aceito": True
        }

        with patch('db.get_connection', return_value=None):
            response = self.app.post('/api/registrar', json=payload)

        self.assertEqual(response.status_code, 200)
        self.assertIn("Salvo offline", response.json['status'])

        self.assertTrue(os.path.exists(db.QUEUE_FILE))
        with open(db.QUEUE_FILE, 'r', encoding='utf-8') as f:
            lines = f.readlines()
            self.assertEqual(len(lines), 1)
            saved_data = json.loads(lines[0])
            self.assertEqual(saved_data['aluno_nome'], "Ana Teste")

    def test_listar_presencas_sem_token(self):
        """Testa a segurança da rota de dashboard."""
        response = self.app.get('/api/presencas')

        self.assertEqual(response.status_code, 401)
        self.assertIn("Não autorizado", response.json['error'])

if __name__ == '__main__':
    import logging
    logging.getLogger().setLevel(logging.WARNING)
    unittest.main()
