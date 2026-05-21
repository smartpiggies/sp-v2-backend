export const piggyFactoryAbi = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'creator', type: 'address' },
      { indexed: true, internalType: 'address', name: 'piggyAddress', type: 'address' },
      { indexed: false, internalType: 'address', name: 'collateralToken', type: 'address' },
      { indexed: false, internalType: 'bool', name: 'isPut', type: 'bool' },
      { indexed: false, internalType: 'bool', name: 'isEuropean', type: 'bool' },
      { indexed: false, internalType: 'uint256', name: 'strikePrice', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'expiryTime', type: 'uint256' },
    ],
    name: 'PiggyCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'componentName', type: 'string' },
      { indexed: true, internalType: 'address', name: 'newAddress', type: 'address' },
    ],
    name: 'ComponentUpdated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'address', name: 'account', type: 'address' },
    ],
    name: 'Paused',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'address', name: 'account', type: 'address' },
    ],
    name: 'Unpaused',
    type: 'event',
  },
  {
    inputs: [],
    name: 'getAdmin',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getFeeParameters',
    outputs: [
      { internalType: 'address', name: 'feeAddress', type: 'address' },
      { internalType: 'uint256', name: 'feePercent', type: 'uint256' },
      { internalType: 'uint256', name: 'feeResolution', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getAuctionManager',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getArbitrationManager',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getOracleResolver',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: '', type: 'address' }],
    name: 'isValidPiggy',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const piggyOptionAbi = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'settler', type: 'address' },
      { indexed: true, internalType: 'address', name: 'writer', type: 'address' },
      { indexed: true, internalType: 'address', name: 'holder', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'writerPayout', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'holderPayout', type: 'uint256' },
    ],
    name: 'OptionSettled',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'requester', type: 'address' },
      { indexed: true, internalType: 'address', name: 'dataResolver', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'oracleFee', type: 'uint256' },
    ],
    name: 'SettlementRequested',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'resolver', type: 'address' },
      { indexed: false, internalType: 'int256', name: 'price', type: 'int256' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'OracleReturned',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'splitter', type: 'address' },
      { indexed: true, internalType: 'address', name: 'originalPiggy', type: 'address' },
      { indexed: false, internalType: 'address', name: 'splitPiggyOne', type: 'address' },
      { indexed: false, internalType: 'address', name: 'splitPiggyTwo', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'splitAmount', type: 'uint256' },
    ],
    name: 'OptionSplit',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'from', type: 'address' },
      { indexed: true, internalType: 'address', name: 'to', type: 'address' },
    ],
    name: 'OptionTransferred',
    type: 'event',
  },
  {
    inputs: [],
    name: 'getDetails',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'writer', type: 'address' },
          { internalType: 'address', name: 'holder', type: 'address' },
          { internalType: 'address', name: 'collateralToken', type: 'address' },
          { internalType: 'address', name: 'dataResolver', type: 'address' },
          { internalType: 'address', name: 'arbiter', type: 'address' },
          { internalType: 'uint256', name: 'collateralAmount', type: 'uint256' },
          { internalType: 'uint256', name: 'lotSize', type: 'uint256' },
          { internalType: 'int256', name: 'strikePrice', type: 'int256' },
          { internalType: 'uint256', name: 'expiryTime', type: 'uint256' },
          { internalType: 'int256', name: 'settlementPrice', type: 'int256' },
          { internalType: 'uint256', name: 'arbitrationLock', type: 'uint256' },
          { internalType: 'bool', name: 'isEuropean', type: 'bool' },
          { internalType: 'bool', name: 'isPut', type: 'bool' },
          { internalType: 'bool', name: 'isRequest', type: 'bool' },
          { internalType: 'bool', name: 'hasBeenSettled', type: 'bool' },
          { internalType: 'bool', name: 'hasBeenCleared', type: 'bool' },
        ],
        internalType: 'struct IPiggyOption.OptionDetails',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'int256', name: 'price', type: 'int256' }],
    name: 'oracleCallback',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const auctionManagerAbi = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'optionAddress', type: 'address' },
      { indexed: true, internalType: 'address', name: 'seller', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'startPrice', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'reservePrice', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'expiryTime', type: 'uint256' },
    ],
    name: 'AuctionStarted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'optionAddress', type: 'address' },
      { indexed: true, internalType: 'address', name: 'bidder', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'bidAmount', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'cooldownEnd', type: 'uint256' },
    ],
    name: 'BidPlaced',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'optionAddress', type: 'address' },
      { indexed: true, internalType: 'address', name: 'buyer', type: 'address' },
      { indexed: true, internalType: 'address', name: 'seller', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'premium', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'fee', type: 'uint256' },
    ],
    name: 'AuctionSettled',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'optionAddress', type: 'address' },
      { indexed: true, internalType: 'address', name: 'seller', type: 'address' },
    ],
    name: 'AuctionEnded',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'optionAddress', type: 'address' },
      { indexed: true, internalType: 'address', name: 'bidder', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'BidReclaimed',
    type: 'event',
  },
  {
    inputs: [{ internalType: 'address', name: 'optionAddress', type: 'address' }],
    name: 'getAuctionDetails',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'startTime', type: 'uint256' },
          { internalType: 'uint256', name: 'expiryTime', type: 'uint256' },
          { internalType: 'uint256', name: 'startPrice', type: 'uint256' },
          { internalType: 'uint256', name: 'reservePrice', type: 'uint256' },
          { internalType: 'uint256', name: 'timeStep', type: 'uint256' },
          { internalType: 'uint256', name: 'priceStep', type: 'uint256' },
          { internalType: 'uint256', name: 'limitPrice', type: 'uint256' },
          { internalType: 'int256', name: 'oraclePrice', type: 'int256' },
          { internalType: 'uint256', name: 'auctionPremium', type: 'uint256' },
          { internalType: 'uint256', name: 'cooldownEnd', type: 'uint256' },
          { internalType: 'address', name: 'activeBidder', type: 'address' },
          { internalType: 'bool', name: 'isActive', type: 'bool' },
          { internalType: 'bool', name: 'bidLimitSet', type: 'bool' },
          { internalType: 'bool', name: 'bidCleared', type: 'bool' },
          { internalType: 'bool', name: 'inProgress', type: 'bool' },
        ],
        internalType: 'struct IAuctionManager.AuctionDetails',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'optionAddress', type: 'address' }],
    name: 'isAuctionActive',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'optionAddress', type: 'address' }],
    name: 'getCurrentAuctionPrice',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const oracleResolverAbi = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'requester', type: 'address' },
      { indexed: true, internalType: 'address', name: 'targetContract', type: 'address' },
      { indexed: false, internalType: 'address', name: 'oracle', type: 'address' },
      { indexed: false, internalType: 'uint8', name: 'requestType', type: 'uint8' },
      { indexed: false, internalType: 'uint256', name: 'fee', type: 'uint256' },
    ],
    name: 'PriceRequested',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'requestId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'targetContract', type: 'address' },
      { indexed: false, internalType: 'int256', name: 'price', type: 'int256' },
      { indexed: false, internalType: 'uint8', name: 'requestType', type: 'uint8' },
    ],
    name: 'PriceFulfilled',
    type: 'event',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'requestId', type: 'uint256' }],
    name: 'getPriceRequest',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'requester', type: 'address' },
          { internalType: 'address', name: 'targetContract', type: 'address' },
          { internalType: 'uint256', name: 'expiryTime', type: 'uint256' },
          { internalType: 'uint8', name: 'requestType', type: 'uint8' },
          { internalType: 'bool', name: 'hasBeenFulfilled', type: 'bool' },
        ],
        internalType: 'struct IOracleResolver.PriceRequest',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const oracleRegistryAbi = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'oracle', type: 'address' },
      { indexed: true, internalType: 'uint256', name: 'index', type: 'uint256' },
    ],
    name: 'OracleRegistered',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'oracle', type: 'address' },
    ],
    name: 'OracleRemoved',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'oracle', type: 'address' },
      { indexed: false, internalType: 'bool', name: 'active', type: 'bool' },
    ],
    name: 'OracleStatusUpdated',
    type: 'event',
  },
] as const;

export const erc20Abi = [
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'name',
    outputs: [{ name: '', type: 'string' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
] as const;
