<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-dark-950 dark:text-white">
    <header class="border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur dark:border-dark-800 dark:bg-dark-900/90">
      <nav class="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <router-link to="/home" class="flex items-center gap-3">
          <span class="h-10 w-10 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-dark-700 dark:bg-dark-800">
            <img :src="siteLogo" alt="奇遇AI" class="h-full w-full object-contain" />
          </span>
          <span>
            <span class="block text-lg font-semibold leading-5">奇遇AI</span>
            <span class="text-xs text-slate-500 dark:text-dark-400">Windows 本地部署</span>
          </span>
        </router-link>
        <router-link
          to="/home"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-dark-700 dark:text-dark-200 dark:hover:bg-dark-800"
        >
          <Icon name="home" size="sm" />
          返回首页
        </router-link>
      </nav>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-10">
      <section class="mb-8">
        <div class="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700 dark:border-primary-800 dark:bg-primary-900/20 dark:text-primary-300">
          <Icon name="terminal" size="sm" />
          PowerShell 脚本生成器
        </div>
        <h1 class="mt-5 text-3xl font-bold tracking-normal text-slate-950 dark:text-white md:text-4xl">
          一键生成奇遇API Windows 部署脚本
        </h1>
        <p class="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-dark-300">
          生成的脚本会从公开 GitHub Release 下载 Windows amd64 发布包，解压到指定目录，并创建启动脚本。脚本不包含密钥，也不会修改系统服务、防火墙或环境变量。
        </p>
      </section>

      <section class="grid gap-6 lg:grid-cols-[360px,1fr]">
        <div class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
          <h2 class="text-lg font-semibold text-slate-950 dark:text-white">部署参数</h2>
          <div class="mt-6 space-y-5">
            <label class="block">
              <span class="text-sm font-medium text-slate-700 dark:text-dark-200">安装目录</span>
              <input
                v-model="installDir"
                class="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-dark-700 dark:bg-dark-950 dark:text-white"
              />
            </label>
            <label class="block">
              <span class="text-sm font-medium text-slate-700 dark:text-dark-200">发布仓库</span>
              <input
                :value="releaseRepo"
                readonly
                class="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 dark:border-dark-700 dark:bg-dark-950 dark:text-dark-300"
              />
            </label>
            <div class="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-200">
              首次运行后端仍需要 PostgreSQL 和 Redis。Windows 19043 本地预览可以先用这个脚本准备程序文件，正式部署时再在云服务器用 Docker 跑后端。
            </div>
          </div>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-dark-800 dark:bg-dark-900">
          <div class="flex flex-col gap-3 border-b border-slate-200 p-5 dark:border-dark-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-950 dark:text-white">PowerShell 代码</h2>
              <p class="mt-1 text-sm text-slate-500 dark:text-dark-400">复制到 Windows PowerShell 后执行。</p>
            </div>
            <button
              type="button"
              @click="copyScript"
              class="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
            >
              <Icon :name="copied ? 'check' : 'copy'" size="sm" />
              {{ copied ? '已复制' : '复制代码' }}
            </button>
          </div>
          <pre class="max-h-[560px] overflow-auto p-5 text-sm leading-6 text-slate-800 dark:text-dark-100"><code>{{ deployScript }}</code></pre>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '@/components/icons/Icon.vue'
import { useAppStore } from '@/stores'

const appStore = useAppStore()

const installDir = ref('$env:USERPROFILE\\qiyu-api')
const releaseRepo = 'Wei-Shaw/sub2api'
const siteLogo = computed(() => appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '/logo.jpg')
const copied = ref(false)

function escapePowerShellString(value: string) {
  return value.replace(/`/g, '``').replace(/"/g, '`"')
}

const deployScript = computed(() => {
  const targetDir = escapePowerShellString(installDir.value.trim() || '$env:USERPROFILE\\qiyu-api')

  return `# 奇遇API Windows 本地部署脚本
# 作用: 下载公开发布包、解压到本机目录，并创建启动脚本。
$ErrorActionPreference = "Stop"

$InstallDir = "${targetDir}"
$ReleaseApi = "https://api.github.com/repos/${releaseRepo}/releases/latest"

Write-Host "准备安装目录: $InstallDir"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Write-Host "读取最新发布版本..."
$release = Invoke-RestMethod -Uri $ReleaseApi -Headers @{ "User-Agent" = "QiyuAPI-Installer" }
$asset = $release.assets | Where-Object { $_.name -match "windows_amd64\\.zip$" } | Select-Object -First 1
if (-not $asset) {
  throw "未找到 Windows amd64 发布包。请检查 ${releaseRepo} 的 Release 附件。"
}

$zipPath = Join-Path $env:TEMP $asset.name
Write-Host "正在下载: $($asset.name)"
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $zipPath

Write-Host "正在解压到: $InstallDir"
Expand-Archive -Path $zipPath -DestinationPath $InstallDir -Force

$exe = Get-ChildItem -Path $InstallDir -Filter "sub2api.exe" -Recurse | Select-Object -First 1
if (-not $exe) {
  throw "已解压，但没有找到 sub2api.exe。"
}

$startScript = Join-Path $InstallDir "start-qiyu-api.ps1"
@"
Set-Location "$($exe.Directory.FullName)"
.\sub2api.exe
"@ | Set-Content -Path $startScript -Encoding UTF8

Write-Host ""
Write-Host "奇遇API 已部署到: $InstallDir"
Write-Host "启动脚本: $startScript"
Write-Host "首次启动会进入安装向导，请准备 PostgreSQL 和 Redis 后继续配置。"
`
})

async function copyScript() {
  await navigator.clipboard.writeText(deployScript.value)
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1800)
}
</script>
