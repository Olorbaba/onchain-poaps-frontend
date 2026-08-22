import { encodePacked, keccak256 } from "viem";
import type { Address } from "viem";

export type AllowlistEntry = { address: Address };

export function parseAllowlist(input: string): AllowlistEntry[] {
  return input.split(/[\n,;\s]+/).filter(Boolean).map((address) => ({ address: address.trim() as Address }));
}

export async function signRecipient(eventId: bigint, chainId: number, recipient: string, signer: any) {
  const digest = keccak256(encodePacked(["uint256", "uint256", "address"], [eventId, BigInt(chainId), recipient as Address]));
  const signature = await signer.signMessage({ message: { raw: digest } });
  return { recipient, digest, signature };
}
