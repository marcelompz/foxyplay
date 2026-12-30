import { createClient } from '@openora/core/react';
import { composeContract } from '@openora/core/contracts';
import { walletContract } from '@openora/core/wallet/contracts';
import { identityContract } from '@openora/core/pam/contracts/identity';
import { lobbyContract } from '@openora/core/casino/contracts/lobby';
import { gamingContract } from '@openora/core/casino/contracts/gaming';

const contract = composeContract({
  identity: identityContract,
  wallet: walletContract,
  lobby: lobbyContract,
  gaming: gamingContract,
});

export const apiClient = createClient(contract, {
  baseUrl: process.env.OPENORA_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010',
});
