import os
from datetime import date, timedelta

import click

from app.extensions import db
from app.models import Event, User
from app.utils.accounts import password_problem


def register_commands(app):
    @app.cli.command("send-reminders")
    def send_reminders():
        from app.routes.events import remind_parents

        tomorrow = date.today() + timedelta(days=1)
        events = Event.query.filter_by(start_date=tomorrow).all()
        for event in events:
            result = remind_parents(event)
            click.echo(f"{event.title}: sent to {result['sent']} parents")
        if not events:
            click.echo("No events tomorrow")

    @app.cli.command("change-all-passwords")
    def change_all_passwords():
        password = os.getenv("DEMO_PASSWORD", "")
        problem = password_problem(password)
        if problem:
            raise click.ClickException(f"DEMO_PASSWORD: {problem}")
        users = User.query.filter(User.removed_at.is_(None)).all()
        for user in users:
            user.set_password(password)
            user.end_sessions()
        db.session.commit()
        click.echo(f"Changed the password on {len(users)} accounts and signed everyone out")

    @app.cli.command("add-demo-learning")
    def add_demo_learning():
        from app.services.learning_demo import add_demo_expenses, add_demo_materials, add_demo_quizzes, add_demo_stops, repair_demo_slips

        materials = add_demo_materials()
        quizzes = add_demo_quizzes()
        click.echo(f"Added {materials} demo learning materials" if materials else "Learning materials already exist, nothing added")
        click.echo(f"Added {quizzes} demo quizzes" if quizzes else "Quizzes already exist, nothing added")
        expenses = add_demo_expenses()
        click.echo(f"Added {expenses} demo expenses" if expenses else "Expenses already exist, nothing added")
        stops = add_demo_stops()
        click.echo(f"Set up bus stops ({stops} changes)" if stops else "Bus stops are already set up")
        slips = repair_demo_slips()
        click.echo(f"Restored {slips} bank slip pictures" if slips else "Bank slip pictures are fine")
