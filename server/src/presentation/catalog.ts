import { getCatalogUseCase } from "@/applications/usecases/queries/get-catalog";
import { reader } from "@/composition";
import Elysia from "elysia";
import { authMacro } from "./shared";

export const catalogRoutes = new Elysia().use(authMacro)

.get('/catalog',  
    ({ userId }) => getCatalogUseCase({ userId }, reader),
    { auth: true }
)