import os
import re
from functools import wraps
from flask import (
    Flask,
    flash,
    redirect,
    render_template,
    request,
    send_from_directory,
    session,
    url_for,
)
from werkzeug.security import check_password_hash

from database import create_user, get_user_by_id, get_user_by_identifier, init_db

app = Flask(__name__, template_folder="templates", static_folder="static")
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key-ganti-di-produksi")

init_db()


def login_required(view_func):
    @wraps(view_func)
    def wrapped_view(*args, **kwargs):
        if "user_id" not in session:
            flash("Silakan login terlebih dahulu untuk mengakses dashboard.", "warning")
            return redirect(url_for("login"))
        return view_func(*args, **kwargs)

    return wrapped_view


@app.route("/")
def index():
    if "user_id" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
@app.route("/login.html", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        identifier = request.form.get("identifier", "").strip()
        password = request.form.get("password", "")
        remember_me = request.form.get("remember_me") == "on"

        if not identifier or not password:
            flash("Username/email dan password wajib diisi.", "error")
            return render_template("login.html"), 400

        user = get_user_by_identifier(identifier)
        if user is None or not check_password_hash(user["password_hash"], password):
            flash("Kredensial tidak valid. Periksa kembali username/email dan password.", "error")
            return render_template("login.html"), 401

        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        session.permanent = remember_me

        flash(f"Berhasil masuk sebagai {user['username']}.", "info")
        return redirect(url_for("dashboard"))

    return render_template("login.html")


@app.route("/register", methods=["GET", "POST"])
@app.route("/register.html", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        if not re.match(r"^[a-zA-Z0-9_]{3,20}$", username):
            flash("Username harus 3-20 karakter (huruf, angka, atau garis bawah).", "error")
            return render_template("register.html"), 400

        if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
            flash("Format alamat email tidak valid.", "error")
            return render_template("register.html"), 400

        if len(password) < 8:
            flash("Password minimal 8 karakter.", "error")
            return render_template("register.html"), 400

        if password != confirm_password:
            flash("Konfirmasi password tidak cocok.", "error")
            return render_template("register.html"), 400

        success, message = create_user(username, email, password)
        if not success:
            flash(message, "error")
            return render_template("register.html"), 400

        flash(message, "info")
        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/dashboard")
@app.route("/dashboard.html")
@login_required
def dashboard():
    current_user = get_user_by_id(session["user_id"])
    if current_user is None:
        session.clear()
        flash("Sesi pengguna tidak ditemukan. Silakan login ulang.", "warning")
        return redirect(url_for("login"))

    return render_template("dashboard.html", user=current_user)


@app.route("/logout")
def logout():
    session.clear()
    flash("Anda telah keluar dari sesi.", "info")
    return redirect(url_for("login"))


@app.route("/static/<path:filename>")
def static_files(filename):
    return send_from_directory(app.static_folder, filename)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)