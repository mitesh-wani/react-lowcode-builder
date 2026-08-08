import strawberry
import strawberry.django
from django.core.exceptions import PermissionDenied
from .models import Workspace


@strawberry.django.type(Workspace)
class WorkspaceType:
    id: strawberry.ID
    name: str
    layout: strawberry.scalars.JSON
    version: int


@strawberry.type
class Query:
    @strawberry.field
    def workspace(self, info: strawberry.Info, id: strawberry.ID) -> WorkspaceType:
        user = info.context.request.user
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        return Workspace.objects.get(id=id, owner=user)

    @strawberry.field
    def workspaces(self, info: strawberry.Info) -> list[WorkspaceType]:
        user = info.context.request.user
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        return list(Workspace.objects.filter(owner=user).order_by("-updated_at"))


@strawberry.type
class Mutation:
    @strawberry.mutation
    def update_workspace(
        self,
        info: strawberry.Info,
        id: strawberry.ID,
        layout: strawberry.scalars.JSON,
        expected_version: int,
    ) -> WorkspaceType:
        user = info.context.request.user
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        workspace = Workspace.objects.get(id=id, owner=user)
        if workspace.version != expected_version:
            raise ValueError("Version conflict")
        workspace.layout = layout
        workspace.version += 1
        workspace.save(update_fields=["layout", "version", "updated_at"])
        return workspace


schema = strawberry.Schema(query=Query, mutation=Mutation)
