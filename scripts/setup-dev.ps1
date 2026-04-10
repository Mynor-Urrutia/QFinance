# ===========================================
# Sistema Financiero Personal - Setup Script
# ===========================================
# Este script configura el entorno de desarrollo completo
# ===========================================

param(
    [switch]$SkipDocker,
    [switch]$SkipFrontend,
    [switch]$ForceRecreate
)

$ErrorActionPreference = "Continue"
# El script esta en scripts/, subimos un nivel para llegar a la raiz del proyecto
$PROJECT_ROOT = Split-Path $PSScriptRoot -Parent
$BACKEND_DIR = Join-Path $PROJECT_ROOT "backend"
$FRONTEND_DIR = Join-Path $PROJECT_ROOT "frontend"
$DOCKER_COMPOSE = Join-Path $PROJECT_ROOT "docker-compose.yml"

# Colores para output
function Write-Step($message) {
    Write-Host "`n==> $message" -ForegroundColor Cyan
}

function Write-Success($message) {
    Write-Host "   [OK] $message" -ForegroundColor Green
}

function Write-Err($message) {
    Write-Host "   [X] $message" -ForegroundColor Red
}

function Write-Warning($message) {
    Write-Host "   [!] $message" -ForegroundColor Yellow
}

function Write-Info($message) {
    Write-Host "   $message" -ForegroundColor Gray
}

# ===========================================
# 1. VERIFICACIONES INICIALES
# ===========================================
Write-Host ""
Write-Host "============================================================" -ForegroundColor Magenta
Write-Host "  Sistema Financiero Personal - Setup de Desarrollo" -ForegroundColor Magenta
Write-Host "============================================================" -ForegroundColor Magenta

Write-Step "Verificando dependencias del sistema..."

# Verificar Docker
Write-Info "Verificando Docker..."
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Err "Docker no esta instalado. Descargalo de: https://docker.com"
    exit 1
}
$dockerVersion = docker --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Err "Docker no esta corriendo. Inicia el Docker Desktop."
    exit 1
}
Write-Success "Docker: $dockerVersion"

# Verificar Docker Compose
Write-Info "Verificando Docker Compose..."
$dockerComposeVersion = docker compose version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Err "Docker Compose no esta disponible."
    exit 1
}
Write-Success "Docker Compose: $dockerComposeVersion"

# Verificar Python
Write-Info "Verificando Python..."
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Err "Python no esta instalado. Descargalo de: https://python.org"
    exit 1
}
$pythonVersion = python --version
Write-Success "Python: $pythonVersion"

# Verificar pip
Write-Info "Verificando pip..."
if (-not (Get-Command pip -ErrorAction SilentlyContinue)) {
    Write-Err "pip no esta instalado."
    exit 1
}
Write-Success "pip disponible"

# Verificar Node.js (opcional para frontend)
if (-not $SkipFrontend) {
    Write-Info "Verificando Node.js..."
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Warning "Node.js no esta instalado. Saltando frontend."
        $SkipFrontend = $true
    } else {
        $nodeVersion = node --version
        $npmVersion = npm --version
        Write-Success "Node.js: $nodeVersion, npm: $npmVersion"
    }
}

# Verificar archivos necesarios
Write-Step "Verificando estructura del proyecto..."
if (-not (Test-Path $DOCKER_COMPOSE)) {
    Write-Err "No se encontro docker-compose.yml"
    exit 1
}
Write-Success "docker-compose.yml encontrado"

if (-not (Test-Path $BACKEND_DIR)) {
    Write-Err "No se encontro el directorio backend/"
    exit 1
}
Write-Success "Directorio backend/ encontrado"

if (-not $SkipFrontend) {
    if (-not (Test-Path $FRONTEND_DIR)) {
        Write-Warning "No se encontro el directorio frontend/. Saltando frontend."
        $SkipFrontend = $true
    } else {
        Write-Success "Directorio frontend/ encontrado"
    }
}

# ===========================================
# 2. CONFIGURAR VARIABLES DE ENTORNO
# ===========================================
Write-Step "Configurando variables de entorno..."

$ENV_FILE = Join-Path $BACKEND_DIR ".env"
$ENV_EXAMPLE = Join-Path $BACKEND_DIR ".env.example"

if (-not (Test-Path $ENV_FILE)) {
    if (Test-Path $ENV_EXAMPLE) {
        Write-Info "Creando .env desde .env.example..."
        Copy-Item $ENV_EXAMPLE $ENV_FILE
        
        # Generar SECRET_KEY
        $secretKey = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 50 | ForEach-Object {[char]$_})
        $envContent = Get-Content $ENV_FILE -Raw
        $envContent = $envContent -replace 'your-secret-key-change-this-in-production', $secretKey
        Set-Content -Path $ENV_FILE -Value $envContent
        
        Write-Success ".env creado"
    } else {
        Write-Err "No se encontro .env.example"
        exit 1
    }
} else {
    Write-Success ".env ya existe"
}

# Verificar variables criticas
$envContent = Get-Content $ENV_FILE -Raw
if ($envContent -notmatch 'DB_NAME=') {
    Write-Err "Falta DB_NAME en .env"
    exit 1
}
if ($envContent -notmatch 'DB_USER=') {
    Write-Err "Falta DB_USER en .env"
    exit 1
}
if ($envContent -notmatch 'DB_PASSWORD=') {
    Write-Err "Falta DB_PASSWORD en .env"
    exit 1
}
Write-Success "Variables de entorno verificadas"

# Extraer configuracion del .env
$dbName = ($envContent -split "`n" | Where-Object { $_ -match '^DB_NAME=' } | ForEach-Object { $_ -replace 'DB_NAME=', '' -replace '#.*', '' } | Select-Object -First 1).Trim()
$dbUser = ($envContent -split "`n" | Where-Object { $_ -match '^DB_USER=' } | ForEach-Object { $_ -replace 'DB_USER=', '' -replace '#.*', '' } | Select-Object -First 1).Trim()
$dbPassword = ($envContent -split "`n" | Where-Object { $_ -match '^DB_PASSWORD=' } | ForEach-Object { $_ -replace 'DB_PASSWORD=', '' -replace '#.*', '' } | Select-Object -First 1).Trim()
$dbHost = ($envContent -split "`n" | Where-Object { $_ -match '^DB_HOST=' } | ForEach-Object { $_ -replace 'DB_HOST=', '' -replace '#.*', '' } | Select-Object -First 1).Trim()
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = 'localhost' }
$dbPort = ($envContent -split "`n" | Where-Object { $_ -match '^DB_PORT=' } | ForEach-Object { $_ -replace 'DB_PORT=', '' -replace '#.*', '' } | Select-Object -First 1).Trim()
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = '3306' }

Write-Info "Base de datos: $dbName en ${dbHost}:${dbPort}"

# ===========================================
# 3. CONFIGURAR BASE DE DATOS MYSQL
# ===========================================
Write-Step "Verificando base de datos MySQL..."

# Verificar si MySQL esta corriendo (por Docker o local)
$mysqlRunning = $false
$mysqlClient = $null

# Intentar con docker exec primero
$mysqlContainer = docker ps --format '{{.Names}}' | Where-Object { $_ -match 'mysql' }
if ($mysqlContainer) {
    Write-Info "MySQL detectado en Docker: $mysqlContainer"
    $mysqlClient = "docker exec -i $mysqlContainer"
    $mysqlRunning = $true
}
# Intentar con mysql client local
elseif (Get-Command mysql -ErrorAction SilentlyContinue) {
    Write-Info "MySQL client local encontrado..."
    $mysqlClient = "mysql"
    $mysqlRunning = $true
}
# Intentar con mariadb client
elseif (Get-Command mariadb -ErrorAction SilentlyContinue) {
    Write-Info "MariaDB client encontrado..."
    $mysqlClient = "mariadb"
    $mysqlRunning = $true
}

if (-not $mysqlRunning) {
    Write-Warning "MySQL client no disponible. Verificando conexion desde Django despues..."
    $mysqlClient = $null
}

# Funcion para probar conexion MySQL
function Test-MySqlConnection($mysqlHost, $port, $user, $password) {
    if (-not $mysqlClient) { return $false }
    
    $envVar = @{ MYSQL_PWD = $password }
    
    try {
        $result = $envVar | Invoke-Expression "$mysqlClient -h $mysqlHost -P $port -u $user -e 'SELECT 1;' 2>&1"
        return $LASTEXITCODE -eq 0
    } catch {
        return $false
    }
}

# Intentar conexion con credenciales del .env
Write-Info "Probando conexion con usuario de la app..."
if (Test-MySqlConnection $dbHost $dbPort $dbUser $dbPassword) {
    Write-Success "Conexion exitosa con usuario $dbUser"
    
    # Verificar que la base de datos exista
    Write-Info "Verificando que la base de datos exista..."
    $envVar = @{ MYSQL_PWD = $dbPassword }
    $result = $envVar | Invoke-Expression "$mysqlClient -h $dbHost -P $dbPort -u $dbUser -e 'SHOW DATABASES LIKE '''$dbName''';' 2>&1"
    
    if ($result -match $dbName) {
        Write-Success "Base de datos '$dbName' existe"
    } else {
        Write-Warning "Base de datos '$dbName' no existe. Se creara automaticamente."
    }
} else {
    Write-Warning "No se pudo conectar con usuario $dbUser"
    Write-Info "Esto puede ser normal si la DB aun no existe o el usuario no tiene permisos."
}

# Ofrecer crear la base de datos
if ($mysqlClient) {
    Write-Info ""
    Write-Info "Para configurar la base de datos manualmente:"
    Write-Info "  1. Asegurate de que MySQL este corriendo (Docker o local)"
    Write-Info "  2. Ejecuta los siguientes comandos en MySQL:"
    Write-Host ""
    Write-Host "CREATE DATABASE IF NOT EXISTS $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" -ForegroundColor Yellow
    Write-Host "CREATE USER IF NOT EXISTS '$dbUser'@'%' IDENTIFIED BY '$dbPassword';" -ForegroundColor Yellow
    Write-Host "GRANT ALL PRIVILEGES ON $dbName.* TO '$dbUser'@'%';" -ForegroundColor Yellow
    Write-Host "FLUSH PRIVILEGES;" -ForegroundColor Yellow
    Write-Host ""
    
    $createDb = Read-Host "[S] Crear base de datos automaticamente  |  [N] Ya la tengo lista  (S/n)"
    if ($createDb -eq '' -or $createDb -eq 'S' -or $createDb -eq 's') {
        # Pedir credenciales root
        Write-Host ""
        Write-Host "   Ingresa las credenciales de MySQL root:" -ForegroundColor Cyan
        $rootUser = Read-Host "   Usuario root [root]"
        if ($rootUser -eq '') { $rootUser = 'root' }
        
        # Leer contrasena sin eco
        $rootPass = Read-Host "   Contrasena root" -AsSecureString
        $rootPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($rootPass))
        
        Write-Info "Probando conexion como root..."
        
        if (Test-MySqlConnection $dbHost $dbPort $rootUser $rootPassPlain) {
            Write-Success "Conexion como root exitosa"
            
            Write-Info "Creando base de datos '$dbName'..."
            $envVar = @{ MYSQL_PWD = $rootPassPlain }
            $result = $envVar | Invoke-Expression "$mysqlClient -h $dbHost -P $dbPort -u $rootUser -e 'CREATE DATABASE IF NOT EXISTS $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;' 2>&1"
            
            if ($LASTEXITCODE -eq 0) {
                Write-Success "Base de datos '$dbName' creada/verificada"
            } else {
                Write-Err "Error al crear base de datos: $result"
            }
            
            Write-Info "Creando usuario '$dbUser'..."
            $envVar = @{ MYSQL_PWD = $rootPassPlain }
            $result = $envVar | Invoke-Expression "$mysqlClient -h $dbHost -P $dbPort -u $rootUser -e 'CREATE USER IF NOT EXISTS '''$dbUser'''@''%'' IDENTIFIED BY '''$dbPassword'''; GRANT ALL PRIVILEGES ON $dbName.* TO '''$dbUser'''@''%''; FLUSH PRIVILEGES;' 2>&1"
            
            if ($LASTEXITCODE -eq 0) {
                Write-Success "Usuario '$dbUser' creado/verificado con privilegios"
            } else {
                Write-Err "Error al crear usuario: $result"
            }
            
            # Limpiar contrasena de memoria
            $rootPassPlain = $null
        } else {
            Write-Err "No se pudo conectar como root. Verifica las credenciales."
        }
    } else {
        Write-Info "Saltando creacion automatica de base de datos."
    }
} else {
    Write-Info ""
    Write-Host "============================================================" -ForegroundColor Yellow
    Write-Host "  IMPORTANTE: Configura la base de datos manualmente" -ForegroundColor Yellow
    Write-Host "  antes de continuar." -ForegroundColor Yellow
    Write-Host "============================================================" -ForegroundColor Yellow
}

# ===========================================
# 4. INSTALAR DEPENDENCIAS DEL BACKEND
# ===========================================
Write-Step "Instalando dependencias del backend..."

Set-Location $BACKEND_DIR

# Crear virtual environment si no existe
$VENV_DIR = Join-Path $BACKEND_DIR "venv"
if (-not (Test-Path $VENV_DIR)) {
    Write-Info "Creando virtual environment..."
    python -m venv $VENV_DIR
    Write-Success "Virtual environment creado"
}

# Activar virtual environment
Write-Info "Activando virtual environment..."
& "$VENV_DIR\Scripts\Activate.ps1"

# Actualizar pip
Write-Info "Actualizando pip..."
python -m pip install --upgrade pip 2>&1 | Out-Null

# Instalar dependencias
Write-Info "Instalando paquetes de requirements.txt..."
pip install -r requirements.txt 2>&1 | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Success "Dependencias del backend instaladas"
} else {
    Write-Err "Error al instalar dependencias del backend"
    exit 1
}

# ===========================================
# 5. CORRER MIGRACIONES DE DJANGO
# ===========================================
Write-Step "Verificando y aplicando migraciones de Django..."

# Asegurar que estamos en el backend dir
Set-Location $BACKEND_DIR

Write-Info "Creando migraciones..."
python manage.py makemigrations --noinput 2>&1 | ForEach-Object { Write-Info $_ }

Write-Info "Aplicando migraciones..."
python manage.py migrate 2>&1 | ForEach-Object { Write-Info $_ }

if ($LASTEXITCODE -eq 0) {
    Write-Success "Migraciones aplicadas correctamente"
} else {
    Write-Err "Error al aplicar migraciones"
    exit 1
}

# ===========================================
# 6. INSTALAR DEPENDENCIAS DEL FRONTEND
# ===========================================
if (-not $SkipFrontend) {
    Write-Step "Instalando dependencias del frontend..."
    
    Set-Location $FRONTEND_DIR
    
    Write-Info "Instalando paquetes de package.json..."
    npm install 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Dependencias del frontend instaladas"
    } else {
        Write-Err "Error al instalar dependencias del frontend"
        exit 1
    }
}

# ===========================================
# 7. LEVANTAR SERVICIOS CON DOCKER
# ===========================================
Write-Step "Levantando servicios con Docker Compose..."

Set-Location $PROJECT_ROOT

# Detener servicios existentes si ForceRecreate
if ($ForceRecreate) {
    Write-Info "Deteniendo servicios existentes..."
    docker compose down 2>&1 | Out-Null
}

# Construir e iniciar servicios
Write-Info "Construyendo e iniciando contenedores..."
docker compose up -d --build 2>&1 | ForEach-Object { Write-Info $_ }

if ($LASTEXITCODE -eq 0) {
    Write-Success "Contenedores iniciados"
} else {
    Write-Err "Error al iniciar contenedores"
    exit 1
}

# Esperar a que MySQL este listo
Write-Info "Esperando a que MySQL este listo..."
$maxRetries = 30
$retryCount = 0
while ($retryCount -lt $maxRetries) {
    $retryCount++
    
    # Intentar conexion simple
    if (Test-MySqlConnection $dbHost $dbPort $dbUser $dbPassword) {
        Write-Success "MySQL esta listo!"
        break
    }
    
    Write-Info "Esperando... ($retryCount/$maxRetries)"
    Start-Sleep -Seconds 2
}

if ($retryCount -ge $maxRetries) {
    Write-Warning "MySQL no respondio a tiempo. Las migraciones se corrieron desde el script."
}

# ===========================================
# 8. VALIDACION FINAL
# ===========================================
Write-Step "Validando que todo este funcionando..."

$allGood = $true

# Verificar estado de contenedores
Write-Info "Estado de contenedores:"
docker compose ps 2>&1 | ForEach-Object { Write-Info $_ }

# Verificar que los contenedores esten corriendo
$dbRunning = docker compose ps --filter "name=db" --filter "status=running" --format "{{.Names}}" 2>$null
$backendRunning = docker compose ps --filter "name=backend" --filter "status=running" --format "{{.Names}}" 2>$null
$frontendRunning = docker compose ps --filter "name=frontend" --filter "status=running" --format "{{.Names}}" 2>$null

if ($dbRunning) {
    Write-Success "MySQL corriendo"
} else {
    Write-Err "MySQL no esta corriendo"
    $allGood = $false
}

if ($backendRunning) {
    Write-Success "Backend corriendo"
} else {
    Write-Err "Backend no esta corriendo"
    $allGood = $false
}

if ($frontendRunning) {
    Write-Success "Frontend corriendo"
} else {
    Write-Err "Frontend no esta corriendo"
    $allGood = $false
}

# Intentar hacer un request simple al backend
Write-Info "Probando API del backend..."
Start-Sleep -Seconds 3
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/health/" -Method GET -TimeoutSec 5 -UseBasicParsing 2>&1
    if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 404) {
        Write-Success "Backend respondiendo correctamente"
    } else {
        Write-Warning "Backend respondiendo con codigo: $($response.StatusCode)"
    }
} catch {
    Write-Warning "No se pudo conectar al backend (puede ser normal si aun esta iniciando)"
}

# Intentar hacer un request simple al frontend
Write-Info "Probando frontend..."
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -Method GET -TimeoutSec 5 -UseBasicParsing 2>&1
    if ($response.StatusCode -eq 200) {
        Write-Success "Frontend respondiendo correctamente"
    } else {
        Write-Warning "Frontend respondiendo con codigo: $($response.StatusCode)"
    }
} catch {
    Write-Warning "No se pudo conectar al frontend (puede ser normal si aun esta iniciando)"
}

# ===========================================
# RESUMEN FINAL
# ===========================================
Write-Host ""
Write-Host "============================================================" -ForegroundColor Magenta
Write-Host "  RESUMEN" -ForegroundColor Magenta
Write-Host "============================================================" -ForegroundColor Magenta

if ($allGood) {
    Write-Host "   [OK] Todo configurado correctamente!" -ForegroundColor Green
} else {
    Write-Host "   [!] Hay problemas, revisa los errores arriba" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "   URLs de acceso:" -ForegroundColor Cyan
Write-Host "   --------------------------------------------------------" -ForegroundColor Cyan
Write-Host "   Frontend:    http://localhost:5173" -ForegroundColor White
Write-Host "   Backend API: http://localhost:8000/api/" -ForegroundColor White
Write-Host "   Admin:       http://localhost:8000/admin/" -ForegroundColor White
Write-Host ""
Write-Host "   Comandos utiles:" -ForegroundColor Cyan
Write-Host "   --------------------------------------------------------" -ForegroundColor Cyan
Write-Host "   Ver logs:         docker compose logs -f" -ForegroundColor White
Write-Host "   Detener:          docker compose down" -ForegroundColor White
Write-Host "   Reiniciar:        docker compose restart" -ForegroundColor White
Write-Host "   Backend shell:    docker compose exec backend bash" -ForegroundColor White
Write-Host "   MySQL shell:      docker compose exec db mysql -u$dbUser -p**** $dbName" -ForegroundColor White
Write-Host ""
Write-Host "   Para generar claves VAPID (notificaciones):" -ForegroundColor Cyan
Write-Host "   --------------------------------------------------------" -ForegroundColor Cyan
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   python manage.py generate_vapid_keys" -ForegroundColor White
Write-Host ""
Write-Host "   Listo! Empieza a desarrollar!" -ForegroundColor Green
