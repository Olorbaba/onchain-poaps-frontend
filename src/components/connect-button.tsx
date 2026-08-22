"use client";
import { ConnectButton as RainbowButton } from "@rainbow-me/rainbowkit";

export function ConnectButton() {
  return (
    <RainbowButton.Custom>
      {({ account, chain, openChainModal, openConnectModal, mounted }) => {
        const ready = mounted; if (!ready) return <div className="h-10 w-32 rounded-full bg-white/10" />;
        return account ? (
          <button onClick={openChainModal} className="rounded-full border border-edge bg-panel px-4 py-2 text-sm">{account.displayName}{chain?.name ? ` · ${chain.name}` : " · Wrong network"}</button>
        ) : (
          <button onClick={openConnectModal} className="rounded-full bg-gradient-to-r from-violet to-cyan px-4 py-2 font-bold text-ink">Connect Wallet</button>
        );
      }}
    </RainbowButton.Custom>
  );
}
