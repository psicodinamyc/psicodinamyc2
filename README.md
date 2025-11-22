# Sistema HCPE - Historia Clínica Psiquiátrica Electrónica

Un sistema completo de gestión médica diseñado para profesionales de salud mental, desarrollado con tecnologías modernas y enfocado en la eficiencia y usabilidad.

## 🚀 Características Principales

### 📋 **Gestión de Pacientes**
- Registro completo de pacientes con datos demográficos
- Estados de pacientes (Activo, Seguimiento, Alta, Inactivo)
- Clasificación por severidad (Leve, Moderado, Grave)
- Búsqueda y filtrado avanzado
- Historiales médicos detallados

### 🏥 **Historias Clínicas Digitales**
- **Datos Generales**: Información demográfica y de contacto
- **Historia Clínica**: Motivo de consulta, enfermedad actual, revisión de sistemas
- **Historia Psiquiátrica**: Antecedentes, hospitalizaciones, intentos de suicidio
- **Historia Médica**: Medicaciones actuales, alergias, antecedentes médicos
- **Historia Familiar**: Antecedentes psiquiátricos y médicos familiares
- **Historia Psicosocial**: Desarrollo, educación, relaciones, aspectos legales
- **Exploración Psicopatológica**: Examen mental completo
- **Diagnóstico**: DSM-5 con ejes diagnósticos y GAF
- **Plan de Tratamiento**: Objetivos, intervenciones, medicación, seguimiento

### 📅 **Sistema de Citas Avanzado**
- **Vista de Calendario**: Calendario visual mensual con citas codificadas por color
- **Vista de Lista**: Lista detallada ordenada por fecha y hora
- **Estados de Citas**: Confirmada, Pendiente, Cancelada, Completada
- **Tipos de Consulta**: Primera consulta, Seguimiento, Control mensual, etc.
- **Gestión de Duración**: Control de tiempo por cita
- **Notas de Cita**: Observaciones adicionales

### 📊 **Dashboard Inteligente**
- **Métricas en Tiempo Real**:
  - Total de pacientes y pacientes activos
  - Citas del día con estado
  - Historias clínicas actualizadas
  - Tasa de citas completadas
- **Actividad Reciente**: Últimas actualizaciones de pacientes
- **Agenda del Día**: Próximas citas con detalles
- **Indicadores de Rendimiento**: Estadísticas de adherencia al tratamiento

### 📈 **Sistema de Reportes Completo**
- **Reportes por Período**: Datos filtrados por rango de fechas
- **Métricas Clave**:
  - Análisis de pacientes por estado
  - Distribución de citas por tipo
  - Tasa de completitud de citas
  - Timeline de actividad diaria
- **Exportación**: CSV y PDF para análisis externos
- **Visualizaciones**: Gráficos de barras y tendencias

### 🔐 **Sistema de Autenticación y Roles**
- **Roles Definidos**:
  - Administrador
  - Psiquiatra
  - Psicólogo
  - Trabajador Social
  - Enfermero
  - Secretario
- **Permisos Granulares**: Control de acceso por funcionalidad
- **Gestión de Usuarios**: Administración completa (solo admin)
- **Sistema de Aprobación de Pacientes**: Flujo completo de registro → aprobación → onboarding automático ✅

## 🛠️ **Tecnologías Utilizadas**

### Frontend
- **React 18** - Framework de interfaz de usuario
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Framework CSS utility-first
- **shadcn/ui** - Componentes UI modernos
- **React Router DOM** - Navegación SPA
- **React Hook Form** - Manejo de formularios
- **TanStack Query** - Gestión de estado del servidor
- **Date-fns** - Manipulación de fechas
- **Lucide React** - Iconografía

### Backend y Base de Datos
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Authentication
  - Row Level Security (RLS)
  - Real-time subscriptions
  - Storage para archivos

### Herramientas de Desarrollo
- **Vite** - Build tool y dev server
- **ESLint** - Linting de código
- **PostCSS** - Procesamiento CSS
- **Autoprefixer** - Prefijos CSS automáticos

## 🗄️ **Estructura de Base de Datos**

### Tablas Principales
- **`profiles`** - Perfiles de usuarios profesionales
- **`user_roles`** - Roles y permisos de usuarios
- **`patients`** - Información de pacientes
- **`medical_records`** - Historias clínicas completas
- **`appointments`** - Sistema de citas médicas

### Características de Seguridad
- **Row Level Security (RLS)** en todas las tablas
- **Políticas de acceso** basadas en roles
- **Funciones de seguridad** para validación de permisos
- **Triggers automáticos** para timestamps

## 🚀 **Instalación y Configuración**

### Prerrequisitos
- Node.js 18+ y npm
- Cuenta de Supabase
- Editor de código (VS Code recomendado)

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone <URL_DEL_REPOSITORIO>
cd zen-build-boost-main
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
Crear archivo `.env.local`:
```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=tu_supabase_anon_key
```

4. **Configurar base de datos**
```bash
# Ejecutar migraciones en Supabase
# Las migraciones están en /supabase/migrations/
```

5. **Ejecutar en desarrollo**
```bash
npm run dev
```

6. **Construir para producción**
```bash
npm run build
```

## 📁 **Estructura del Proyecto**

```
src/
├── components/          # Componentes reutilizables
│   ├── ui/             # Componentes base de shadcn/ui
│   ├── appointments/   # Componentes de citas
│   ├── medical-record/ # Componentes de historia clínica
│   ├── patients/       # Componentes de pacientes
│   └── Layout.tsx      # Layout principal
├── contexts/           # Contextos de React
│   └── AuthContext.tsx # Autenticación y roles
├── hooks/              # Custom hooks
├── integrations/       # Integraciones externas
│   └── supabase/       # Cliente y tipos de Supabase
├── lib/                # Utilidades
├── pages/              # Páginas principales
│   ├── Dashboard.tsx
│   ├── Patients.tsx
│   ├── MedicalRecord.tsx
│   ├── Appointments.tsx
│   ├── Reports.tsx
│   └── ...
└── App.tsx             # Componente raíz
```

## 🔧 **Funcionalidades Técnicas Destacadas**

### Gestión de Estado
- **TanStack Query** para caché y sincronización con servidor
- **Context API** para autenticación y estado global
- **Local State** con useState para componentes específicos

### Manejo de Formularios
- **React Hook Form** con validación Zod
- **Componentes controlados** para inputs complejos
- **Validación en tiempo real** con feedback visual

### Optimizaciones de Rendimiento
- **Lazy loading** de componentes pesados
- **Memoización** de componentes complejos
- **Queries optimizadas** con índices de base de datos
- **Paginación** en listas grandes

### Accesibilidad
- **ARIA labels** en todos los componentes interactivos
- **Navegación por teclado** completa
- **Contrast ratios** WCAG AA
- **Screen reader friendly**

## 🎨 **Diseño UI/UX**

### Principios de Diseño
- **Material Design 3** inspirado
- **Consistencia visual** en toda la aplicación
- **Responsive design** para todos los dispositivos
- **Dark/Light mode** (preparado para implementar)

### Componentes Destacados
- **Calendario visual** para citas
- **Forms multi-step** para historias clínicas
- **Dashboard con métricas** en tiempo real
- **Sistema de notificaciones** con toast messages

## 🔒 **Seguridad**

### Medidas Implementadas
- **Autenticación JWT** con Supabase Auth
- **Row Level Security** en PostgreSQL
- **Validación de permisos** en frontend y backend
- **Sanitización de inputs** para prevenir XSS
- **HTTPS enforcement** en producción

### Privacidad de Datos
- **Cumplimiento HIPAA** ready
- **Encriptación** de datos sensibles
- **Auditoría** de accesos (timestamps automáticos)
- **Backup automático** con Supabase

## 📱 **Responsive Design**

- **Mobile First** approach
- **Breakpoints**: Mobile (320px+), Tablet (768px+), Desktop (1024px+)
- **Touch-friendly** interfaces
- **Optimización** para pantallas pequeñas

## 🚀 **Próximas Funcionalidades**

### En Desarrollo
- [ ] Notificaciones push para citas
- [ ] Integración con calendarios externos (Google, Outlook)
- [ ] Firma digital para documentos
- [ ] Chat en tiempo real entre profesionales
- [ ] API REST para integraciones externas

### Planificadas
- [ ] Aplicación móvil nativa
- [ ] Inteligencia artificial para sugerencias diagnósticas
- [ ] Telemedicina integrada
- [ ] Análisis predictivo de adherencia al tratamiento
- [ ] Integración con dispositivos wearables

## 📞 **Soporte y Contacto**

Para soporte técnico, sugerencias o reportar bugs:
- **Issues**: Utilizar el sistema de issues de GitHub
- **Documentación**: Wiki del proyecto
- **Email**: [tu-email@dominio.com]

## 📄 **Licencia**

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

**Desarrollado con ❤️ para profesionales de salud mental**
