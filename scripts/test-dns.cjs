const dns = require('node:dns')

const originalLookup = dns.lookup.bind(dns)

dns.lookup = (hostname, options, callback) => {
  let lookupOptions = options
  let done = callback

  if (typeof options === 'function') {
    done = options
    lookupOptions = undefined
  }

  if (hostname === 'localhost') {
    const family = typeof lookupOptions === 'object' && lookupOptions?.family === 6 ? 6 : 4
    const address = family === 6 ? '::1' : '127.0.0.1'
    process.nextTick(() => done(null, address, family))
    return
  }

  originalLookup(hostname, lookupOptions, done)
}

if (dns.promises) {
  const originalPromiseLookup = dns.promises.lookup.bind(dns.promises)
  dns.promises.lookup = async (hostname, options) => {
    if (hostname === 'localhost') {
      const family = typeof options === 'object' && options?.family === 6 ? 6 : 4
      return { address: family === 6 ? '::1' : '127.0.0.1', family }
    }
    return originalPromiseLookup(hostname, options)
  }
}
