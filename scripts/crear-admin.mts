import { auth } from "../lib/auth";

const [correo, nombre, contrasena] = process.argv.slice(2);

if (!correo || !nombre || !contrasena) {
  console.error("Uso: npx tsx --env-file=.env.local scripts/crear-admin.mts 'correo' 'Nombre' 'contraseña'");
  process.exit(1);
}
if (contrasena.length < 10) {
  console.error("La contraseña debe tener al menos 10 caracteres.");
  process.exit(1);
}

const ctx = await auth.$context;
const existente = await ctx.internalAdapter.findUserByEmail(correo.toLowerCase());
if (existente) {
  console.error("Ya existe un usuario con ese correo.");
  process.exit(1);
}

const usuario = await ctx.internalAdapter.createUser(
  {
    email: correo.toLowerCase(),
    name: nombre,
    emailVerified: true,
    role: "admin",
  },
  { method: "admin" },
);
await ctx.internalAdapter.linkAccount({
  userId: usuario.id,
  providerId: "credential",

  accountId: usuario.id,
  password: await ctx.password.hash(contrasena),
});

console.log(`Administrador creado: ${usuario.email}`);
process.exit(0);