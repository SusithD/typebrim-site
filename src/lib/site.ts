export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/typebrim-site";
export const origin = "https://susithd.github.io";
export const pathFor = (route: "/" | "/lab" | "/support" | "/privacy") =>
  basePath + route + (route === "/" ? "" : "/");
export const asset = (name: string) => basePath + "/" + name;
