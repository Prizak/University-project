import os
import json
import logging
from flask import Flask, request, jsonify, send_from_directory
from dotenv import load_dotenv

load_dotenv()

import db

app = Flask(__name__, static_folder='../static')

db.init_db()

# ==============================================================================
# Rotas Frontend (Servindo a pasta estática)
# ==============================================================================
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/dashboard')
def dashboard():
    return send_from_directory(app.static_folder, 'dashboard.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

# ==============================================================================
# Rotas de API (Ana - Backend)
# ==============================================================================
@app.route('/api/registrar', methods=['POST'])
def registrar():
    data = request.json
    if not data:
        return jsonify({"error": "Payload inválido"}), 400

    required_fields = ['aluno_nome', 'aluno_telefone', 'aluno_matricula', 'aluno_faculdade', 'aluno_curso', 'lgpd_aceito']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Campo ausente: {field}"}), 400

    telefone = str(data['aluno_telefone'])
    if not telefone.isdigit():
        return jsonify({"error": "Telefone deve conter apenas números"}), 422
    if not data['lgpd_aceito']:
        return jsonify({"error": "Consentimento LGPD é obrigatório"}), 422

    logging.info(f"📥 Recebendo dados de {data['aluno_nome']} ({telefone})...")

    conn = db.get_connection()
    if not conn:
        db.save_offline(data)
        return jsonify({"status": "Salvo offline (banco indisponível)"}), 200

    try:
        cursor = conn.cursor()

        cursor.execute(
            "SELECT id FROM presencas WHERE aluno_telefone = ? AND date(timestamp) = date('now')",
            (telefone,)
        )
        if cursor.fetchone():
            return jsonify({"error": "Aluno já registrou presença hoje."}), 422

        cursor.execute(
            """INSERT INTO presencas
            (aluno_nome, aluno_telefone, aluno_matricula, aluno_faculdade, aluno_curso, lgpd_aceito)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (data['aluno_nome'], telefone, data['aluno_matricula'],
             data['aluno_faculdade'], data['aluno_curso'], 1)
        )
        conn.commit()
        logging.info("✅ Registro salvo no SQLite.")
        return jsonify({"status": "PRESENTE"}), 200

    except Exception as e:
        logging.error(f"Erro ao inserir no banco: {e}")
        db.save_offline(data)
        return jsonify({"status": "Salvo offline (Erro no banco)"}), 200
    finally:
        conn.close()

@app.route('/api/presencas', methods=['GET'])
def listar_presencas():
    token = request.headers.get('X-Admin-Token')
    if token != os.getenv('ADMIN_TOKEN'):
        return jsonify({"error": "Não autorizado"}), 401

    conn = db.get_connection()
    if not conn:
        return jsonify({"error": "Banco indisponível"}), 503

    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM presencas WHERE date(timestamp) = date('now') ORDER BY timestamp DESC")
        rows = [dict(row) for row in cursor.fetchall()]

        for row in rows:
            if row.get('timestamp'):
                row['timestamp'] = row['timestamp'].replace(' ', 'T') + 'Z'

        return jsonify(rows), 200
    except Exception as e:
        logging.error(f"Erro ao listar presenças: {e}")
        return jsonify({"error": "Erro interno"}), 500
    finally:
        conn.close()

@app.route('/api/sync', methods=['POST'])
def sync_offline():
    token = request.headers.get('X-Admin-Token')
    if token != os.getenv('ADMIN_TOKEN'):
        return jsonify({"error": "Não autorizado"}), 401

    if not os.path.exists(db.QUEUE_FILE):
        return jsonify({"status": "Fila vazia"}), 200

    conn = db.get_connection()
    if not conn:
        return jsonify({"error": "Banco ainda indisponível"}), 503

    try:
        with open(db.QUEUE_FILE, 'r', encoding='utf-8') as f:
            lines = f.readlines()

        if not lines:
            return jsonify({"status": "Fila vazia"}), 200

        cursor = conn.cursor()
        inseridos = 0
        erros = 0

        for line in lines:
            try:
                data = json.loads(line)
                telefone = str(data['aluno_telefone'])

                cursor.execute(
                    "SELECT id FROM presencas WHERE aluno_telefone = ? AND date(timestamp) = date('now')",
                    (telefone,)
                )
                if not cursor.fetchone():
                    cursor.execute(
                        """INSERT INTO presencas
                        (aluno_nome, aluno_telefone, aluno_matricula, aluno_faculdade, aluno_curso, lgpd_aceito)
                        VALUES (?, ?, ?, ?, ?, ?)""",
                        (data['aluno_nome'], telefone, data['aluno_matricula'],
                         data['aluno_faculdade'], data['aluno_curso'], 1)
                    )
                    inseridos += 1
            except Exception as e:
                logging.error(f"Erro ao sincronizar registro: {e}")
                erros += 1

        conn.commit()
        os.remove(db.QUEUE_FILE)
        logging.info(f"🔄 Sincronização concluída: {inseridos} inseridos, {erros} falhas.")
        return jsonify({"status": "Sincronizado", "inseridos": inseridos, "erros": erros}), 200

    except Exception as e:
        logging.error(f"Erro durante sincronização: {e}")
        return jsonify({"error": "Erro na sincronização"}), 500
    finally:
        conn.close()

# ==============================================================================
# Rota de Histórico por Dia
# ==============================================================================
@app.route('/api/historico', methods=['GET'])
def historico():
    token = request.headers.get('X-Admin-Token')
    if token != os.getenv('ADMIN_TOKEN'):
        return jsonify({"error": "Não autorizado"}), 401

    conn = db.get_connection()
    if not conn:
        return jsonify({"error": "Banco indisponível"}), 503

    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT date(timestamp) as data, COUNT(*) as total
            FROM presencas
            WHERE date(timestamp) < date('now')
            GROUP BY date(timestamp)
            ORDER BY date(timestamp) DESC
        """)
        dias = [dict(row) for row in cursor.fetchall()]

        result = []
        for dia in dias:
            cursor.execute("""
                SELECT aluno_nome, aluno_faculdade, aluno_curso,
                       strftime('%H:%M', timestamp) as horario
                FROM presencas
                WHERE date(timestamp) = ?
                ORDER BY timestamp
            """, (dia['data'],))
            result.append({
                'data': dia['data'],
                'total': dia['total'],
                'presencas': [dict(r) for r in cursor.fetchall()]
            })

        return jsonify(result), 200
    except Exception as e:
        logging.error(f"Erro ao buscar histórico: {e}")
        return jsonify({"error": "Erro interno"}), 500
    finally:
        conn.close()


# ==============================================================================
# Rotas de Catálogo — Faculdades e Cursos
# ==============================================================================
def _listar_catalogo(tabela):
    conn = db.get_connection()
    if not conn:
        return jsonify([]), 200
    try:
        cursor = conn.cursor()
        cursor.execute(f"SELECT nome FROM {tabela} ORDER BY nome")
        return jsonify([row['nome'] for row in cursor.fetchall()]), 200
    except Exception as e:
        logging.error(f"Erro ao listar {tabela}: {e}")
        return jsonify([]), 200
    finally:
        conn.close()

def _adicionar_catalogo(tabela):
    token = request.headers.get('X-Admin-Token')
    if token != os.getenv('ADMIN_TOKEN'):
        return jsonify({"error": "Não autorizado"}), 401
    data = request.json or {}
    nome = data.get('nome', '').strip()
    if not nome:
        return jsonify({"error": "Nome inválido"}), 400
    conn = db.get_connection()
    try:
        conn.cursor().execute(f"INSERT INTO {tabela} (nome) VALUES (?)", (nome,))
        conn.commit()
        return jsonify({"status": "ok"}), 201
    except Exception:
        return jsonify({"error": "Já existe"}), 409
    finally:
        conn.close()

def _remover_catalogo(tabela, nome):
    token = request.headers.get('X-Admin-Token')
    if token != os.getenv('ADMIN_TOKEN'):
        return jsonify({"error": "Não autorizado"}), 401
    conn = db.get_connection()
    try:
        conn.cursor().execute(f"DELETE FROM {tabela} WHERE nome = ?", (nome,))
        conn.commit()
        return jsonify({"status": "ok"}), 200
    except Exception as e:
        logging.error(f"Erro ao remover de {tabela}: {e}")
        return jsonify({"error": "Erro interno"}), 500
    finally:
        conn.close()

@app.route('/api/faculdades', methods=['GET'])
def listar_faculdades():
    return _listar_catalogo('faculdades')

@app.route('/api/faculdades', methods=['POST'])
def adicionar_faculdade():
    return _adicionar_catalogo('faculdades')

@app.route('/api/faculdades/<nome>', methods=['DELETE'])
def remover_faculdade(nome):
    return _remover_catalogo('faculdades', nome)

@app.route('/api/cursos', methods=['GET'])
def listar_cursos():
    return _listar_catalogo('cursos')

@app.route('/api/cursos', methods=['POST'])
def adicionar_curso():
    return _adicionar_catalogo('cursos')

@app.route('/api/cursos/<nome>', methods=['DELETE'])
def remover_curso(nome):
    return _remover_catalogo('cursos', nome)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
