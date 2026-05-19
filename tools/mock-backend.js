const http = require('http')

const port = Number(process.env.PORT || 8080)

function send(res, status, payload) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type, authorization, accept-language',
    'access-control-allow-methods': 'GET,POST,OPTIONS'
  })
  res.end(JSON.stringify(payload))
}

function ok(res, data) {
  send(res, 200, { code: 0, message: 'success', data })
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = ''
    req.on('data', chunk => {
      body += chunk
    })
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        resolve({})
      }
    })
  })
}

function makeUser(email = 'admin@qiyu.local') {
  return {
    id: 1,
    email,
    username: 'admin',
    role: 'admin',
    status: 'active',
    balance: 9999999.87,
    concurrency: 5,
    avatar_url: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}

function emptyPage(items = []) {
  return {
    items,
    total: items.length,
    page: 1,
    page_size: 20,
    total_pages: 1
  }
}

const emptyDashboardStats = {
  total_api_keys: 0,
  active_api_keys: 0,
  total_requests: 0,
  total_input_tokens: 0,
  total_output_tokens: 0,
  total_cache_creation_tokens: 0,
  total_cache_read_tokens: 0,
  total_tokens: 0,
  total_cost: 0,
  total_actual_cost: 0,
  today_requests: 0,
  today_input_tokens: 0,
  today_output_tokens: 0,
  today_cache_creation_tokens: 0,
  today_cache_read_tokens: 0,
  today_tokens: 0,
  today_cost: 0,
  today_actual_cost: 0,
  average_duration_ms: 0,
  rpm: 0,
  tpm: 0
}

const emptyAdminStats = {
  total_api_keys: 0,
  active_api_keys: 0,
  total_accounts: 0,
  normal_accounts: 0,
  error_accounts: 0,
  total_requests: 0,
  today_requests: 0,
  today_new_users: 0,
  total_users: 1,
  today_tokens: 0,
  total_tokens: 0,
  today_cost: 0,
  today_account_cost: 0,
  today_actual_cost: 0,
  total_cost: 0,
  total_account_cost: 0,
  total_actual_cost: 0,
  rpm: 0,
  tpm: 0,
  average_duration_ms: 0,
  active_users: 0,
  uptime: 0
}

const publicSettings = {
  registration_enabled: true,
  email_verify_enabled: false,
  force_email_on_third_party_signup: false,
  registration_email_suffix_whitelist: [],
  promo_code_enabled: false,
  password_reset_enabled: true,
  invitation_code_enabled: false,
  turnstile_enabled: false,
  turnstile_site_key: '',
  site_name: '奇遇AI',
  site_logo: '/logo.jpg',
  site_subtitle: '奇遇API 智能网关服务',
  api_base_url: 'http://127.0.0.1:8080',
  contact_info: '',
  doc_url: '',
  home_content: '',
  hide_ccs_import_button: false,
  payment_enabled: false,
  table_default_page_size: 20,
  table_page_size_options: [10, 20, 50, 100],
  custom_menu_items: [],
  custom_endpoints: [],
  linuxdo_oauth_enabled: false,
  wechat_oauth_enabled: false,
  wechat_oauth_open_enabled: false,
  wechat_oauth_mp_enabled: false,
  wechat_oauth_mobile_enabled: false,
  oidc_oauth_enabled: false,
  oidc_oauth_provider_name: 'OIDC',
  github_oauth_enabled: false,
  google_oauth_enabled: false,
  backend_mode_enabled: false,
  version: 'local-preview',
  balance_low_notify_enabled: false,
  account_quota_notify_enabled: false,
  balance_low_notify_threshold: 0,
  channel_monitor_enabled: true,
  channel_monitor_default_interval_seconds: 60,
  available_channels_enabled: false,
  risk_control_enabled: false,
  affiliate_enabled: false
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const path = url.pathname

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'content-type, authorization, accept-language',
      'access-control-allow-methods': 'GET,POST,OPTIONS'
    })
    res.end()
    return
  }

  if (req.method === 'GET' && path === '/api/v1/settings/public') {
    ok(res, publicSettings)
    return
  }

  if (req.method === 'POST' && path === '/api/v1/auth/register') {
    const body = await readBody(req)
    const user = makeUser(body.email || 'admin@qiyu.local')
    ok(res, {
      access_token: 'local-preview-token',
      refresh_token: 'local-preview-refresh-token',
      expires_in: 86400,
      token_type: 'Bearer',
      user
    })
    return
  }

  if (req.method === 'POST' && path === '/api/v1/auth/login') {
    const body = await readBody(req)
    const user = makeUser(body.email || 'admin@qiyu.local')
    ok(res, {
      access_token: 'local-preview-token',
      refresh_token: 'local-preview-refresh-token',
      expires_in: 86400,
      token_type: 'Bearer',
      user
    })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/auth/me') {
    ok(res, makeUser())
    return
  }

  if (req.method === 'POST' && path === '/api/v1/auth/refresh') {
    ok(res, {
      access_token: 'local-preview-token',
      refresh_token: 'local-preview-refresh-token',
      expires_in: 86400
    })
    return
  }

  if (req.method === 'POST' && path === '/api/v1/auth/logout') {
    ok(res, { message: 'ok' })
    return
  }

  if (req.method === 'POST' && path === '/api/v1/auth/validate-promo-code') {
    ok(res, { valid: false, error_code: 'not_found' })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/subscriptions') {
    ok(res, [])
    return
  }

  if (req.method === 'GET' && path === '/api/v1/subscriptions/active') {
    ok(res, [])
    return
  }

  if (req.method === 'GET' && path === '/api/v1/subscriptions/progress') {
    ok(res, [])
    return
  }

  if (req.method === 'GET' && path === '/api/v1/subscriptions/summary') {
    ok(res, { active_count: 0, subscriptions: [] })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/announcements') {
    ok(res, [])
    return
  }

  if (req.method === 'GET' && path === '/api/v1/usage/dashboard/stats') {
    ok(res, emptyDashboardStats)
    return
  }

  if (req.method === 'GET' && path === '/api/v1/usage/dashboard/trend') {
    ok(res, {
      trend: [],
      start_date: url.searchParams.get('start_date') || '',
      end_date: url.searchParams.get('end_date') || '',
      granularity: url.searchParams.get('granularity') || 'day'
    })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/usage/dashboard/models') {
    ok(res, {
      models: [],
      start_date: url.searchParams.get('start_date') || '',
      end_date: url.searchParams.get('end_date') || ''
    })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/usage') {
    ok(res, emptyPage())
    return
  }

  if (req.method === 'GET' && path === '/api/v1/admin/dashboard/stats') {
    ok(res, emptyAdminStats)
    return
  }

  if (req.method === 'GET' && path === '/api/v1/admin/dashboard/snapshot-v2') {
    ok(res, {
      generated_at: new Date().toISOString(),
      start_date: url.searchParams.get('start_date') || '',
      end_date: url.searchParams.get('end_date') || '',
      granularity: url.searchParams.get('granularity') || 'hour',
      stats: emptyAdminStats,
      trend: [],
      models: [],
      groups: [],
      users_trend: []
    })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/admin/dashboard/users-trend') {
    ok(res, {
      trend: [],
      start_date: url.searchParams.get('start_date') || '',
      end_date: url.searchParams.get('end_date') || '',
      granularity: url.searchParams.get('granularity') || 'hour'
    })
    return
  }

  if (req.method === 'GET' && path === '/api/v1/admin/dashboard/users-ranking') {
    ok(res, {
      ranking: [],
      total_actual_cost: 0,
      total_requests: 0,
      total_tokens: 0
    })
    return
  }

  send(res, 404, { code: 404, message: `Mock endpoint not implemented: ${req.method} ${path}` })
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Qiyu mock backend listening at http://127.0.0.1:${port}`)
})
