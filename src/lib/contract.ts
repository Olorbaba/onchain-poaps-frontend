export const CONTRACT_ADDRESS = "0xC3249356a483fbe17d5355D39105D2eA666d9de6" as const;
export const BASE_SEPOLIA_ID = 84532;

export const poapAbi = [
  {
    type: "event", name: "NewMint",
    inputs: [
      { name: "eventId", type: "uint256", indexed: true },
      { name: "recipient", type: "address", indexed: true }
    ]
  },
  {
    type: "function", name: "registerEvent", stateMutability: "nonpayable",
    inputs: [
      { name: "name", type: "string" }, { name: "description", type: "string" },
      { name: "eventDate", type: "uint256" }, { name: "location", type: "string" },
      { name: "allowlistRoot", type: "bytes32" }, { name: "svgImage", type: "string" },
      { name: "externalUrl", type: "string" }, { name: "flags", type: "uint8" }
    ], outputs: [{ type: "uint256" }]
  },
  { type: "function", name: "mint", stateMutability: "nonpayable", inputs: [{ name: "eventId", type: "uint256" }], outputs: [] },
  {
    type: "function", name: "allowlistMint", stateMutability: "nonpayable",
    inputs: [{ name: "eventId", type: "uint256" }, { name: "merkleProof", type: "bytes32[]" }], outputs: []
  },
  {
    type: "function", name: "mintWithSignature", stateMutability: "nonpayable",
    inputs: [{ name: "eventId", type: "uint256" }, { name: "signature", type: "bytes" }], outputs: []
  },
  {
    type: "function", name: "creatorMint", stateMutability: "nonpayable",
    inputs: [{ name: "eventId", type: "uint256" }, { name: "recipients", type: "address[]" }], outputs: []
  },
  {
    type: "function", name: "updateAllowlistRoot", stateMutability: "nonpayable",
    inputs: [{ name: "eventId", type: "uint256" }, { name: "newRoot", type: "bytes32" }], outputs: []
  },
  {
    type: "function", name: "updateEventPublic", stateMutability: "nonpayable",
    inputs: [{ name: "eventId", type: "uint256" }, { name: "isPublic", type: "bool" }], outputs: []
  },
  { type: "function", name: "totalEvents", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  {
    type: "function", name: "events", stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "name", type: "string" }, { name: "description", type: "string" },
      { name: "eventDate", type: "uint256" }, { name: "location", type: "string" },
      { name: "allowlistRoot", type: "bytes32" }, { name: "svgImage", type: "address" },
      { name: "creator", type: "address" }, { name: "createdAt", type: "uint256" },
      { name: "externalUrl", type: "string" }, { name: "isSoulbound", type: "bool" },
      { name: "isPublic", type: "bool" }
    ]
  },
  { type: "function", name: "hasClaimed", stateMutability: "view", inputs: [{ name: "", type: "uint256" }, { name: "", type: "address" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "uri", stateMutability: "view", inputs: [{ name: "eventId", type: "uint256" }], outputs: [{ type: "string" }] },
  { type: "function", name: "getMultichainEventId", stateMutability: "view", inputs: [{ name: "eventId", type: "uint256" }], outputs: [{ type: "string" }] }
] as const;

export const newMintEventAbi = {
  type: "event", name: "NewMint",
  inputs: [
    { name: "eventId", type: "uint256", indexed: true },
    { name: "recipient", type: "address", indexed: true }
  ]
} as const;

export const newEventAbi = {
  type: "event", name: "NewEvent",
  inputs: [
    { name: "eventId", type: "uint256", indexed: true },
    { name: "name", type: "string", indexed: false },
    { name: "creator", type: "address", indexed: true }
  ]
} as const;
