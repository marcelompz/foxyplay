import { createClient } from '@openora/core/react';
import { composeContract } from '@openora/core/contracts';
import { walletContract } from '@openora/core/wallet/contracts';
import { identityContract } from '@openora/core/pam/contracts/identity';

const contract = composeContract({
  identity: identityContract,
  wallet: walletContract,
});

export const apiClient = createClient(contract, {
  baseUrl: process.env.OPENORA_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010',
});
