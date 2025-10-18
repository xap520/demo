module.exports = {
  ucoin: {
    common: {
      NEXT_PUBLIC_PLATFORM: 'ucoin'
    },
    // 测试环境
    dev: {
      NEXT_PUBLIC_BASIC_API: 'https://front-dev-ucoin-h5.test100.me',
      NEXT_PUBLIC_PORT: '3000',
      NEXT_PUBLIC_NODE_SERVICE: 'https://redis.front.com' // 另外部署的node服务，更新和存储数据到redis
    },
    sit: {
      NEXT_PUBLIC_BASIC_API: 'https://sky0005.cc',
      NEXT_PUBLIC_PORT: '3001',
      NEXT_PUBLIC_NODE_SERVICE: 'https://test800.vip' // 另外部署的node服务，更新和存储数据到redis
    },
    // 预发环境
    uat: {
      NEXT_PUBLIC_BASIC_API: 'https://www.emcbbb.com',
      NEXT_PUBLIC_PORT: '3001',
      NEXT_PUBLIC_NODE_SERVICE: 'https://test800.vip' // 另外部署的node服务，更新和存储数据到redis
    },

    // 生产环境
    prod: {
      NEXT_PUBLIC_BASIC_API: 'https://ni9xx.com',
      NEXT_PUBLIC_PORT: '3002',
      NEXT_PUBLIC_NODE_SERVICE: 'https://test800.vip' // 另外部署的node服务，更新和存储数据到redis
    }
  },

  op8: {
    common: {
      NEXT_PUBLIC_PLATFORM: 'ucoin'
      // PORT: 9001
    },
    // 测试环境
    dev: {
      NEXT_PUBLIC_BASIC_API: 'https://test800.vip/',
      NEXT_PUBLIC_PORT: '3000'
    },
    sit: {
      NEXT_PUBLIC_BASIC_API: 'https://sky0005.cc/',
      NEXT_PUBLIC_PORT: '3001'
    },
    // 预发环境
    uat: {
      NEXT_PUBLIC_BASIC_API: 'https://www.emcbbb.com/',
      NEXT_PUBLIC_PORT: '3001'
    },

    // 生产环境
    prod: {
      NEXT_PUBLIC_BASIC_API: 'https://ni9xx.com',
      NEXT_PUBLIC_PORT: '3002'
    }
  }
};
