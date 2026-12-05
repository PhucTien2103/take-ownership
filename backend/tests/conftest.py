"""Test configuration — uses a fresh file-based SQLite DB for every test session."""
import os
import tempfile
import pytest
from pathlib import Path

# Point to a temp DB before any app import
_tmp = tempfile.mktemp(suffix=".db")
os.environ["DB_PATH"] = _tmp

# Now safe to import db — it will use _tmp
import backend.app.db as db_module
from backend.app.db import metadata, reset_db


@pytest.fixture(autouse=True)
def reset_database():
    """Recreate tables and reload seed data before every test."""
    metadata.create_all(db_module.engine)
    reset_db()
    yield
    # cleanup handled by OS on process exit
