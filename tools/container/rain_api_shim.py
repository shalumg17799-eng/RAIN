"""OPTIONAL runtime shim for the Insights API container. No file of insights-api is changed; this module wraps one method in memory.

WHY: at the current HEAD of insights-api, `app/services/ask.py::AskService.ask` imports `ask_insights_server` (the live Insights
Server path that `app/controllers/ask.py` and `app/services/insights_server.py` document) but never calls it. For a client listed in
INSIGHTS_SERVER_APPS it instead posts to `{INSIGHTS_SERVER_URL}/ask` and reads `request.session_id`, a field `AskRequest` no longer
has, so every non-greeting question ends in HTTP 500 (AttributeError: 'AskRequest' object has no attribute 'session_id').

WHAT: for a client that has an Insights Server app, hand the request to the API's own `ask_insights_server(request, ctx)` exactly as
its docstring describes (persona/client/market from the JWT, the persona's Bearer key, only the filled genui_components returned).
Every other client, and personas that are not onboarded, keep the original behaviour.

REMOVE IT: delete the `command:` and the shim volume of the insights-api service in docker-compose.yml once ask.py calls
ask_insights_server itself (the fix is one `return await ask_insights_server(request, ctx)` in the insights-server branch).
"""
from app.main import app  # the real, unmodified FastAPI application
from app.services import ask as ask_module
from app.services.insights_server import app_for_client, ask_insights_server

_original_ask = ask_module.AskService.ask


async def ask(self, request, ctx):
    if app_for_client(ctx.client_id) and await ask_module._personas.validate(ctx.client_id, ctx.persona_id):
        return await ask_insights_server(request, ctx)
    return await _original_ask(self, request, ctx)


ask_module.AskService.ask = ask

__all__ = ["app"]
