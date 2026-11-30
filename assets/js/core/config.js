/* =========================================================
   Studia-IA · core/config.js
   Configuración del proyecto.

   Estas variables van en el cliente y son PÚBLICAS por diseño:
   - La URL y la anon key de Supabase las necesita el navegador
     para hablar con la base de datos, pero la seguridad real la
     da el Row Level Security (RLS): cada usuario solo ve sus filas.
   - La única clave PRIVADA es la de Groq, que vive en los Secrets
     de la Edge Function (nunca en el navegador ni en este fichero).

   En producción, los valores reales pueden inyectarse editando este
   fichero en el despliegue; ver .env.example para las variables.
   ========================================================= */
(function (global) {
  'use strict';

  global.Studia = global.Studia || {};

  Studia.config = {
    /* Proyecto de Supabase (plan gratuito). La anon key es pública;
       la service_role NO va aquí ni en ningún fichero del cliente. */
    SUPABASE_URL: 'https://naiedtswuyrlcxorztlo.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5haWVkdHN3dXlybGN4b3J6dGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM5NjgyMjUsImV4cCI6MjEwOTU0NDIyNX0.i_6dp7HpYC_AWuCAM8etKznsJkP1vxQVKtH-c8KwdIA',

    /* URL de la Edge Function que habla con Groq. Se deriva de la
       URL de Supabase, no es una clave. */
    lunaUrl: function () {
      return Studia.config.SUPABASE_URL + '/functions/v1/luna-chat';
    }
  };
})(window);
