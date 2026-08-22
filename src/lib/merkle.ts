import { MerkleTree } from "merkletreejs";
import { encodePacked, keccak256 } from "viem";

export function createAllowlistTree(addresses: string[]) {
  const leaves = addresses.map((address) => keccak256(encodePacked(["address"], [address.trim() as `0x${string}`])));
  return new MerkleTree(leaves, keccak256, { sortPairs: true });
}

export function createAllowlistPayload(addresses: string[]) {
  const tree = createAllowlistTree(addresses);
  const root = tree.getHexRoot();
  const proofs = Object.fromEntries(addresses.map((address) => [
    address.toLowerCase(), { leaf: keccak256(encodePacked(["address"], [address.trim() as `0x${string}`])), proof: tree.getHexProof(keccak256(encodePacked(["address"], [address.trim() as `0x${string}`]))) }
  ]));
  return { root, proofs };
}
