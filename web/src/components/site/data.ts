// Sample drives for the demos. Every account, host and size below is made up.

export interface Drive {
  account: string;
  cache: string;
  folder: string;
  login: boolean;
  mounted: boolean;
  name: string;
  path: string;
  service: string;
  space: string;
  // Share of the storage that is full, 0 to 1. Missing when the service does not report it.
  used?: number;
}

export const DRIVES: Drive[] = [
  {
    name: "Google Drive",
    service: "Google Drive",
    account: "you@gmail.com",
    mounted: true,
    login: true,
    folder: "Everything",
    path: "~/dokky/Google Drive",
    space: "9.3 GiB of 15 GiB",
    used: 0.62,
    cache: "640 MiB of 10 GiB",
  },
  {
    name: "Home NAS",
    service: "SSH / SFTP",
    account: "nas.home.arpa",
    mounted: true,
    login: true,
    folder: "/volume1/media",
    path: "~/dokky/Home NAS",
    space: "1.9 TiB of 4 TiB",
    used: 0.48,
    cache: "312 MiB of 20 GiB",
  },
  {
    name: "Work OneDrive",
    service: "OneDrive",
    account: "you@acme.dev",
    mounted: true,
    login: true,
    folder: "Everything",
    path: "~/dokky/Work OneDrive",
    space: "270 GiB of 1 TiB",
    used: 0.26,
    cache: "128 MiB of 10 GiB",
  },
  {
    name: "Team Dropbox",
    service: "Dropbox",
    account: "you@acme.dev",
    mounted: true,
    login: false,
    folder: "/Design",
    path: "~/dokky/Team Dropbox",
    space: "1.4 TiB of 3 TiB",
    used: 0.47,
    cache: "2.1 GiB of 10 GiB",
  },
  {
    name: "Photos S3",
    service: "S3 storage",
    account: "photos-archive",
    mounted: false,
    login: false,
    folder: "Everything",
    path: "~/dokky/Photos S3",
    space: "Free space unknown",
    cache: "Empty",
  },
];

export const INSTALL = "npm i -g dokky";
export const REPO = "https://github.com/itzzritik/Dokky";
export const NPM = "https://www.npmjs.com/package/dokky";
