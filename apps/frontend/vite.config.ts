import { networkInterfaces } from "node:os";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const DEV_SERVER_PORT = 5173;

/**
 * Virtual adapters (WSL, Hyper-V, VirtualBox, VMware, VPN tunnels) carry
 * addresses no phone on the Wi-Fi can reach, so they are never offered as
 * the machine's address on the local network.
 */
const VIRTUAL_ADAPTER_PATTERN =
  /vethernet|wsl|hyper-v|virtualbox|vmware|vbox|docker|tailscale|zerotier|loopback/i;

/**
 * Home routers hand out 192.168.x.x most often, then 10.x.x.x, then
 * 172.16-31.x.x, so a machine with several adapters offers them in that
 * order. Anything outside those ranges comes last.
 */
const PRIVATE_RANGE_PREFERENCE: ReadonlyArray<RegExp> = [
  /^192\.168\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
];

function privateRangeRank(address: string): number {
  const rank = PRIVATE_RANGE_PREFERENCE.findIndex((range) => range.test(address));
  return rank === -1 ? PRIVATE_RANGE_PREFERENCE.length : rank;
}

/**
 * The address other devices on the network can reach this machine at.
 * A browser only knows the address it was opened on — on the host
 * machine that is `localhost`, which on a phone means the phone itself —
 * so it is worked out here, where the network interfaces are visible,
 * and handed to the app at build time.
 */
function findLanAddress(): string | null {
  const candidates = Object.entries(networkInterfaces())
    .filter(([name]) => !VIRTUAL_ADAPTER_PATTERN.test(name))
    .flatMap(([, addresses]) => addresses ?? [])
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address)
    .sort((a, b) => privateRangeRank(a) - privateRangeRank(b));

  return candidates[0] ?? null;
}

export default defineConfig({
  plugins: [react()],
  define: {
    "import.meta.env.VITE_LAN_HOST": JSON.stringify(findLanAddress() ?? ""),
  },
  server: {
    port: DEV_SERVER_PORT,
    host: true, // binds 0.0.0.0 so LAN devices can reach the dev server, matching apps/backend/src/main.ts
  },
});
