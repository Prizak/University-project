import os
import json
import sqlite3
import logging
from datetime import datetime, timezone

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(BASE_DIR, 'vem_presenca.db')
QUEUE_FILE = os.path.join(BASE_DIR, 'queue_offline.jsonl')

def get_connection():
    try:
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        return conn
    except Exception as e:
        logging.error(f"Erro ao conectar ao SQLite: {e}")
        return None

def init_db():
    conn = get_connection()
    if not conn:
        logging.warning("SQLite offline. Não foi possível inicializar o banco.")
        return
    try:
        cursor = conn.cursor()
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS presencas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            aluno_nome TEXT NOT NULL,
            aluno_telefone TEXT NOT NULL,
            aluno_matricula TEXT NOT NULL,
            aluno_faculdade TEXT NOT NULL,
            aluno_curso TEXT NOT NULL,
            lgpd_aceito INTEGER NOT NULL DEFAULT 0,
            status TEXT DEFAULT 'PRESENTE',
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """)
        # Expressões em UNIQUE constraints não são suportadas no CREATE TABLE do SQLite;
        # o índice único precisa ser criado separadamente.
        cursor.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_dia
        ON presencas(aluno_telefone, date(timestamp))
        """)

        cursor.execute("CREATE TABLE IF NOT EXISTS faculdades (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE)")
        cursor.execute("CREATE TABLE IF NOT EXISTS cursos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE)")

        for f in ['UNIS', 'UNISEPE', 'COC']:
            cursor.execute("INSERT OR IGNORE INTO faculdades (nome) VALUES (?)", (f,))
        for c in ['Análise e Desenvolvimento de Sistemas', 'Engenharia de Software', 'Ciência da Computação', 'Gestão de TI', 'Outro']:
            cursor.execute("INSERT OR IGNORE INTO cursos (nome) VALUES (?)", (c,))

        conn.commit()
        logging.info("✅ Banco SQLite verificado/criado com sucesso.")
    except Exception as e:
        logging.error(f"Erro ao inicializar banco: {e}")
    finally:
        conn.close()

def save_offline(payload):
    try:
        payload['fallback_timestamp'] = datetime.now(timezone.utc).isoformat()
        with open(QUEUE_FILE, 'a', encoding='utf-8') as f:
            f.write(json.dumps(payload, ensure_ascii=False) + '\n')
        logging.info(f"⚠️ MySQL indisponível. Registro salvo em {QUEUE_FILE}")
        return True
    except Exception as e:
        logging.error(f"Erro fatal ao salvar offline: {e}")
        return False
