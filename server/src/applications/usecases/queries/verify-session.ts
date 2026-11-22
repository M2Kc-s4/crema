import type { ITokenSigner } from "@/applications/ports/itoken-signer"
import { ErrUnauthorized } from "@/error"

type Command = {
    refresh: string
}

export async function verifySessionUseCase(cmd: Command, signer: ITokenSigner) {
    try {
        return await signer.verifyRefresh(cmd.refresh)
    } 
    catch {
        throw ErrUnauthorized
    }
    
}