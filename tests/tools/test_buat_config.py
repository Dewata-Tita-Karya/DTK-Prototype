import json

import pytest

from buat_config import baca_env, buat


def test_env_menjadi_config_js():
    js = buat({"DTK_AKUN": "AKN-1:rahasia, AKN-3:gudang1", "DTK_DEMO_TOOLBAR": "false"})
    data = json.loads(js.split("DTK.config = ", 1)[1].rstrip().rstrip(";"))
    assert data == {"contoh": False, "demoToolbar": False, "akun": [{"id": "AKN-1", "sandi": "rahasia"}, {"id": "AKN-3", "sandi": "gudang1"}]}


def test_toolbar_bawaan_menyala():
    js = buat({"DTK_AKUN": "AKN-1:x"})
    assert '"demoToolbar": true' in js


@pytest.mark.parametrize("akun", ["", "AKN-1", "AKN-1:", ":x", "AKN-1:a,AKN-1:b"])
def test_akun_tidak_sah_ditolak(akun):
    with pytest.raises(ValueError):
        buat({"DTK_AKUN": akun})


def test_sandi_aneh_aman_di_js():
    js = buat({"DTK_AKUN": "AKN-1:a\"</script>"})
    assert "</script>" not in js


def test_baca_env_abaikan_komentar_dan_kutip(tmp_path):
    f = tmp_path / ".env"
    f.write_text('# komentar\nDTK_AKUN="AKN-1:a"\n\nDTK_DEMO_TOOLBAR=true\n', encoding="utf-8")
    assert baca_env(f) == {"DTK_AKUN": "AKN-1:a", "DTK_DEMO_TOOLBAR": "true"}
