/*
 * Which Simple Icons the logo page takes, and where they go. The page shows
 * them as logos of tools and integrations: software, developer tools, SaaS and
 * web services, platforms, and the payment, communication, cloud and AI
 * services a product integrates with. Each kept icon is listed under one of the
 * collection's categories; an icon listed nowhere is left out.
 *
 * Left out on purpose: consumer and industrial brands, carmakers, airlines and
 * transport, retailers and food, banks, media outlets and franchises, game
 * studios and games, sports, public bodies, and brands that have no place in a
 * design library (adult, gambling, imageboards, controversial platforms,
 * alcohol and tobacco). `EXCLUDED` names the groups whose reason the report
 * should give; every other unlisted brand counts as « not a tool or integration ».
 *
 * Keys are Simple Icons titles; `@<slug>` names one icon when two share a title.
 * Titles are separated by « | ».
 */

const list = (text) => text.split("|").map((t) => t.trim()).filter(Boolean);

/** Category id (scripts/logos/categories.mjs) → Simple Icons kept in it. */
export const KEEP = {
  ai: list(`AI SDK|Agent Skills|Activeloop|BentoML|Braintrust|Clarifai|Coze|CrewAI|DeepL|DeepMind|Dlib|Edge Impulse|Fish Audio|Google Jules|Grid.ai|Haystack|LangChain Corporate|Langflow|LangGraph|LibreTranslate|Ludwig|Meta AI|MediaPipe|MLflow|Modal|ModelScope|New API|NotebookLM|ONNX|OpenAI Gym|OpenMined|Optuna|PaddlePaddle|Poe|PyG|PySyft|Qodo|Rasa|Ray|remove.bg|Roboflow|spaCy|Tencent Hy|tinygrad|TRAE|CodeBuddy|Ultralytics|vLLM|Vowpal Wabbit|Weights & Biases|YOLO|Z.ai|Zilliz|Google Translate|Dataiku`),

  integrations: list(`1Password|Abstract|Adroll|AfterShip|Aircall|Akiflow|Airbyte|Alby|Apifox|AppGallery|Appian|Appsmith|Backendless|Baserow|Bitly|Bio Link|Brandfetch|Brandfolder|Buffer|Budibase|BuySellAds|Calendly|Campaign Monitor|Canvas|ChatBot|Chatwoot|Clockify|Coggle|Convertio|Crowdin|Disqus|Dovetail|Egnyte|Expensify|Favro|Feedly|File.io|Fillout|Flipboard|Formbricks|Formspree|Formstack|Freepik|G2|GIPHY|Glassdoor|Google AdMob|Google Ads|Google AdSense|Google Apps Script|Google Campaign Manager 360|Google Display & Video 360|Google Docs|Google Earth|Google Earth Engine|Google Fonts|Google Forms|Google Marketing Platform|Google Photos|Google Tasks|Google Street View|GoToMeeting|Grammarly|Gravatar|Greenhouse|Gusto|HackMD|HelpDesk|HERE|Hi Bob|Hootsuite|Iconfinder|Iconify|IconJar|Icons8|IcoMoon|iLovePDF|ImprovMX|Indeed|Instapaper|Inoreader|Invoice Ninja|KashFlow|KnowledgeBase|LanguageTool|Linktree|LiveChat|LogMeIn|Lucid|Mailtrap|MapLibre|MapTiler|Mapillary|Matillion|Mautic|Maze|Moqups|Mural|MYOB|NextBillion.ai|Noun Project|Novu|ntfy|OpenCage|OpenProject|OpenStreetMap|Openverse|Organic Maps|Osano|Padlet|Paychex|Personio|Pexels|Pinboard|Pivotal Tracker|Pixabay|Plane|Pond5|Postiz|pr.co|Prezi|ProcessOn|Proto.io|Pushbullet|Qualtrics|QuickBooks|Read.cv|ReadMe|RescueTime|RevenueCat|Roam Research|Runrun.it|Sage|Screencastify|Sessionize|Shortcut|Showpad|SimpleLocalize|SlideShare|Speaker Deck|Spotlight|Staffbase|Stagetimer|StackEdit|Statuspal|SurveyMonkey|Tarteaucitron|Ticket Tailor|TinyLetter|Toggl|Toggl Track|Transifex|Twenty|Typeform|Upptime|UserVoice|VEED|Vyond|WeTransfer|what3words|When I Work|Wistia|Workplace|Xero|Zoho|Zyte|Gumroad|listmonk|Fyle|TaxBuzz|@hive|Momenteo|Kenmei|Notist|Paperless-ngx|Rezgo|FareHarbor|TableCheck|BentoBox|Wellfound|Welcome to the Jungle|Upwork|Fiverr|Freelancer|Toptal|Malt|Thumbtack|Wantedly|OneStream|Similarweb|Social Blade|Soundcharts|data.ai|Crunchbase|Statista|Trusted Shops|Yoast|WP Rocket|Woo|Mezmo`),

  software: list(`7Zip|AB Download Manager|Alfred|AnyDesk|Apache OpenOffice|Ardour|Audacity|Audiobookshelf|AutoHotkey|AutoIt|BitComet|BitTorrent|Bitwig|Calibre-Web|CCleaner|Claris|Cryptomator|Dolphin|Duplicati|FileZilla|Files|foobar2000|FreeTube|Heroic Games Launcher|Homarr|Homepage|Image Toolbox|Immich|Infuse|Jellyfin|Emby|Plex|Joplin|Kdenlive|Kodi|KOReader|LibreOffice|LibreTube|LMMS|LocalSend|Mihon|mpv|NewPipe|Notesnook|Obtainium|ONLYOFFICE|OSMC|Overleaf|Pro Tools|qbittorrent|QuickTime|Rainmeter|RetroArch|Lutris|RustDesk|ShareX|Simplenote|SiYuan|Subtitle Edit|TeamViewer|Things|Thunderbird|TickTick|Transmission|Trilium|uTorrent|VLC media player|VirtualBox|Winamp|Wine|Wondershare Filmora|Wondershare|XSplit|Zettlr|Zotero|Mendeley|Actual Budget|Firefly III|Ghostfolio|Grocy|Mealie|Karakeep|Wallabag|Vikunja|Monica|Seafile|ownCloud|Nextcloud|Syncthing|Filen|Proton Drive|Tresorit|MEGA|Ente|Cockpit|Webmin|Proxmox|TrueNAS|Unraid|openmediavault|FreeNAS|YunoHost|Umbrel|Cloudron|LinuxServer|Watchtower|Pi-hole|Frigate|Rclone|BorgBackup|Veeam|Datto|ReVanced|Magisk|Tampermonkey|Dark Reader|Refined GitHub|AdGuard|AdAway|AdBlock|Adblock Plus|uBlock Origin|Ghostery|PreMiD|Setapp|PortableApps.com|Chocolatey|MacPorts|Flathub|Flatpak|AppImage|Distrobox|pkgsrc|htop|Nushell|GNU Bash|GNOME Terminal|Hyper|Termius|Warp|Rich|Textual|Ratatui|Typer|tqdm|Kando|Rime|Linphone|Zoiper|Mumble|TeamSpeak|Jitsi|BigBlueButton|Element|Cinny|Fluxer|Vencord|BetterDiscord|Streamlabs|Elgato|AntennaPod|Pocket Casts|Overcast|Podcast Addict|Castro|Player FM|Castbox|Stremio|Invidious|Piped|SearXNG|FreshRSS|Folo|Feedly|Anki|Reactive Resume|Standard Resume|Inkdrop|Notepad++|AList|Kuma|Glance|Homebridge|Home Assistant Community Store|openHAB|ioBroker|ESPHome|Tasmota|Zigbee2MQTT|Traccar|Frigate|Immich|Paperless-ngx|webtrees|Piwigo|SmugMug|Flickr|500px|EyeEm|VSCO|Picsart|Pixlr|Photopea|Image.sc|ImageJ|Vivaldi`),

  design: list(`Aseprite|Autodesk|AutoCAD|Autodesk Maya|Autodesk Revit|Archicad|Blockbench|Boxy SVG|Cinema 4D|CorelDRAW|DaVinci Resolve|diagrams.net|FontBase|FontForge|FreeCAD|Frontify|Houdini|Krita|Lunacy|MarvelApp|Material Design|Material Design Icons|MediBang Paint|Nucleo|Nuke|Octane Render|Corona Renderer|OpenSCAD|Phosphor Icons|Rhinoceros|Rive|SketchUp|Sketchfab|Tinkercad|TurboSquid|Twinmotion|Vectary|Vectorworks|VEGAS|Vector Logo Zone|Microstation|Awwwards|CSS Design Awards|Lospec|UpLabs|ArtStation|Dribbble|Behance|Simple Icons|Simple Icons CDN|Web Awesome|Interaction Design Foundation|Spark AR|PlanGrid|Trimble|Dassault Systèmes|Coggle|Eraser|Spine|Esoteric Software|Dragonframe|Cesium|Blender`),

  framework: list(`A-Frame|Actix|AIOHTTP|Apache Cordova|AvaloniaUI|B4X|Blazor|Bevy|Buefy|Electron Fiddle|Fastlane|Filament|Framework7|Frappe|GetX|Hibernate|Iced|Inertia|JHipster|Jetpack Compose|JUCE|Ktor|Laravel Horizon|Laravel Nova|Leptos|Livewire|Lumen|Moleculer|MonoGame|Nette|NodeGui|Neutralinojs|Nextra|Orchard Core|Phoenix Framework|Polymer Project|Probot|Ruby Sinatra|Sanic|Sencha|Solid|Spring Boot|Spring Security|Symphony|Tokio|Vapor|Wagmi|Yew|Zend|Material for MkDocs|mdBook|Docsify|Sphinx|Jamstack|Roots|Roots Bedrock|Roots Sage|Starship|Zensical|Pelican|Hexo|Gatsby|Svelte|Lit|Bricks|Flower|Celery|Scrapy|Dask|Modin|Taipy|oclif|wgpu|Raylib|SFML|LITIENGINE|Stencyl|Construct 3|Gamemaker|Ren'Py|Cocos|Corona Engine|CRYENGINE|Source Engine|PlayCanvas|Bitsy|Lazarus|Delphi|RAD Studio|C++ Builder|Embarcadero|DevExpress|Ionic|Qt|wasmCloud|Wasmer|Knative|Dapr|Fresh|Odin|Teal|Luau|Tauri`),

  library: list(`Ajv|Anime.js|Apache ECharts|Ariakit|AntV|Await|Cairo Graphics|Cheerio|CodeMirror|Cytoscape.js|date-fns|Drizzle|Folium|Formik|GeoPandas|GreenSock|Handlebars.js|i18next|InteractJS|Jinja|Konva|Mamba UI|Matter.js|MobX-State-Tree|Nano Stores|NgRx|Normalize.css|Nunjucks|Openlayers|pino|Plotly|PrimeFaces|PrimeNG|PrimeReact|PrimeVue|ProseMirror|Pug|React Bootstrap|React Hook Form|React Table|Redux-Saga|Reka UI|reveal.js|RSocket|RxDB|SciPy|ScrollReveal|Semantic UI React|sharp|Skeleton|SQLAlchemy|Swiper|SymPy|Thymeleaf|Tidyverse|Underscore.js|Vanilla Extract|visx|xyflow|zx|GDAL|H3|libuv|EJS|Doctrine|Boost|Open3D|Qiskit|Numba|Taichi Graphics|LVGL|Iconify|Lucide|Rich|Hypothesis|Gutenberg|Keystone|Apache PDFBox|Apache Lucene|Apache FreeMarker|Apache Arrow|Apache Avro|Apache Parquet|GStreamer|FMOD|Wwise|glTF|OpenGL|Vulkan|WebGPU|Khronos Group`),

  language: list(`Ada|Apache Groovy|Common Lisp|D|Delphi|Luau|Octave|Pine Script|Racket|Red|Vala|Wolfram Language|Typst|Taichi Lang|XML|UML|Common Workflow Language|LaTeX|Org|Scratch|Processing Foundation|Wolfram Mathematica|Wolfram|RISC-V`),

  runtime: list(`PyPy|Deno Deploy|ROS|Ray`),

  devtool: list(`30 seconds of code|Acode|Adminer|Apache Ant|Apache Maven|AutoCannon|Autoprefixer|avajs|Bazel|Beekeeper Studio|Biome|Black|BEM|Browserslist|Burp Suite|Charles|Chainguard|Cloudsmith|CMake|Code::Blocks|CodeFactor|Codefresh|Codemagic|Codeship|CodeStream|Coder|commitlint|Compiler Explorer|Conan|Conda-Forge|Contributor Covenant|Conventional Commits|Cookiecutter|Create React App|CSS Modules|DBeaver|Devbox|Development Containers|Docs.rs|Doxygen|Electron Fiddle|electron-builder|Fig|Flyway|Fossil SCM|Gerrit|Git Extensions|Git for Windows|Git LFS|GitBook|GitCode|Gitee|GitHub Pages|gitignore.io|Gitpod|Gradle Play Publisher|HAProxy|Insomnia|JDoodle|JitPack|JFrog|JFrog Pipelines|JSON Web Tokens|JSR|Just|Kaniko|Keep a Changelog|Keploy|Kubespray|Laragon|Lefthook|Lens|Libraries.io|Liquibase|LocalXpose|MAMP|MinGW-w64|MyGet|Nginx Proxy Manager|Nrwl|NSIS|OpenAPI Initiative|OpenVSX|Packagist|PDM|Phabricator|phpMyAdmin|pipx|PlatformIO|pre-commit|prek|PurgeCSS|PyScaffold|PythonAnywhere|PyUp|Qlty|quicktype|Rapid|Read the Docs|ReSharper|RunKit|Rye|Ruff|Scalar|Scrutinizer CI|SemVer|ServBay|Setuptools|Shields.io|Skaffold|Skypack|Sonar|SonarQube for IDE|SonarQube Server|Sonatype|SourceForge|SourceHut|SPDX|StackShare|StandardJS|Studio 3T|SVGO|SvgTrace|Tangled|Task|Tower|Try It Online|ty|unpkg|Verdaccio|Wappalyzer|WXT|XAMPP|Yaak|Bun|Moonrepo|Turbo|Knip|AtomGit|Artifact Hub|asciinema|Asciidoctor|Awesome Lists|Codementor|CodersRank|Coderwall|devRant|Stack Exchange|Server Fault|Super User|roadmap.sh|The Algorithms|Gitconnected|Hashnode|Hacker Noon|DVC|Infracost|OpsLevel|@backstage|ManageIQ|Babel|ESLint|Prettier|Postman|Hoppscotch|Swagger|Kong|Envoy Proxy|Traefik Mesh|Pomerium|Pangolin|Velocity|Eclipse Che|Eclipse Adoptium|Eclipse Jetty|Eclipse Vert.x|Eclipse Mosquitto|OpenJDK|Embark|Thanos|Probot|Agent Skills`),

  editor: list(`Apache NetBeans IDE|Lapce|LazyVim|Micro Editor|PhpStorm|Rider|RubyMine|RStudio IDE|Spyder IDE|WebStorm|Notepad++|Observable|Deepnote|Quarto|Google Colab`),

  testing: list(`Blazemeter|CodeceptJS|Gatling|Locust|Apache JMeter|Suitest|Testin|TestRail|Tricentis|Upptime|Keploy`),

  build: list(`Bazel|electron-builder|Gradle Play Publisher|Moonrepo`),

  database: list(`Apache Cassandra|Apache CouchDB|Apache Doris|Apache Druid|Apache HBase|Apache Hive|Apache Kylin|Apache Solr|CrateDB|DataStax|EnterpriseDB|Event Store|FerretDB|GreptimeDB|H2 Database|Interbase|MariaDB Foundation|MinIO|OceanBase|Presto|ScyllaDB|TiDB|Trino|VictoriaMetrics|ZincSearch|Teradata|Talend|Google Bigtable|Google Cloud Spanner|Cloudera|Apache Hadoop|Apache Spark|Apache Flink|Apache Storm|Apache Pulsar|Apache RocketMQ|Apache NiFi|Apache Airflow|Apache DolphinScheduler|Apache Superset|Google Pub/Sub|Google Dataflow|Google Dataproc|Google Cloud Composer|Google Cloud Storage|Wasabi|dlthub|Prefect|HiveMQ|Rook|Longhorn|Ceph|OpenZFS`),

  hosting: list(`Alwaysdata|Apache CloudStack|bunny.net|CapRover|Civo|Clever Cloud|Cloud 66|Cloud Foundry|Cloudways|Deno Deploy|Equinix Metal|Exoscale|Fuga Cloud|Gandi|Gcore|InfinityFree|Infomaniak|Ionos|Kinsta|NameSilo|netcup|Netim|OpenNebula|OpenStack|Pantheon|Paperspace|Platform.sh|Plesk|Porkbun|RainYun|Rumahweb|Spaceship|SpeedyPage|UpCloud|VEXXHOST|Yandex Cloud|Nutanix|Red Hat Open Shift|Omada Cloud|PythonAnywhere|BisectHosting|Pterodactyl|Namebase|Nextcloud`),

  devops: list(`Buddy|Cilium|Cirrus CI|CloudBees|Cloud Native Build|CNCF|containerd|Distrobox|Falco|Fluent Bit|Fluentd|Linux Containers|Open Containers Initiative|OpenFaaS|QEMU|Rundeck|Salt Project|Semaphore CI|Talos|Tekton|Watchtower|Torizon|Kubespray|Knative|Kaniko|Skaffold|Codefresh|JFrog Pipelines`),

  iac: list(`OpenTofu|Salt Project`),

  monitoring: list(`Checkmk|Dash0|Downdetector|Honeybadger|Icinga|Netdata|Oh Dear|Pingdom|Sensu|Sumo Logic|Speedtest|Statuspal|Upptime|Mezmo|Uptime Kuma|PageSpeed Insights`),

  analytics: list(`Baremetrics|ChartMogul|Deepnote|KNIME|Parse.ly|Qlik|Quantcast|Redash|Simple Analytics|Similarweb|Umami|MicroStrategy|Plotly|Observable|Palantir|Statista|Hotjar`),

  platform: list(`ArcGIS|ESRI|Automattic|Ingress|SAP|Odoo|ERPNext|CiviCRM|HumHub|Kentico|OpenText|Pimcore|Sitecore|Shopware|VTEX|Salla|Zoho|Intuit|UiPath|Camunda|Appian|Retool|Tilda Publishing|Wix|Webflow|Big Cartel|Sellfy|Payhip|Etsy|Allegro|Kickstarter|GoFundMe|Every.org|Liberapay|Ulule|JustGiving|Boosty|AFDIAN|Patreon|Ko-fi|Kit|Google Summer of Code|Major League Hacking|Devpost|Hackster|Instructables|Hackaday|Thingiverse|Printables|Thangs|Tindie|Itch.io|Game Jolt|Modrinth|SpigotMC|Thunderstore|Steamworks|SteamDB|Roblox Studio|Top.gg|Unicode|Fido Alliance|OpenID|WebAuthn|Open Badges|Credly|ORCID|DOI|Zenodo|figshare|OSF|arXiv|alphaXiv|ResearchGate|Semantic Scholar|Google Scholar|Scopus|PubMed|SSRN|Papers With Code|protocols.io|Wikidata|Wikimedia Commons|Wikipedia|Internet Archive|OpenStreetMap|Linux Foundation|OpenJS Foundation|Open Source Initiative|OWASP|Creative Commons|Mozilla|Apache|IndieWeb|ActivityPub|RSS|Matrix|XMPP|MQTT|Jabber|Semantic Web|PWA|webcomponents.org|WebGPU|Zigbee|Bluetooth|NFC|DLNA|MIDI|NDI|iBeacon|Qi|AirPlay Audio|AirPlay Video|Google Cast|Google Nearby|Android Auto|Contactless Payment|SEPA|Unlicense|GPLv3`),

  cms: list(`Apostrophe|BookStack|Botble CMS|CloudCannon|Contao|Contensis|Craft CMS|Grav|Kirby|MODX|October CMS|Pagekit|ProcessWire|Stackbit|Statamic|Textpattern|TiddlyWiki|Wiki.js|Known|phpBB|vBulletin|Discourse|Blogger|Micro.blog|Write.as|Tistory|Velog|Ghost|Miraheze|Fandom|wiki.gg|Leanpub|GitBook|ReadMe|MainWP|Yoast|Gutenberg|Keystone|Tilda Publishing`),

  authentication: list(`2FAS|Aegis Authenticator|Authelia|FusionAuth|Google Authenticator|Keybase|OpenID|Yubico|WebAuthn|Fido Alliance|Kakao|SimpleLogin|addy.io`),

  secrets: list(`Enpass|KeePassXC|KeeWeb|Keeper|Vaultwarden|Cryptomator`),

  cybersecurity: list(`abuse.ch|Avast|Avira|Bitdefender|Bugcrowd|Checkmarx|CyberDefenders|Fortinet|Hashcat|Have I Been Pwned|HackerOne|Intigriti|Kaspersky|Malwarebytes|McAfee|Metasploit|Norton|Open Bug Bounty|OWASP Dependency-Check|Palo Alto Networks|PortSwigger|Qualys|Root Me|SecurityScorecard|Snort|SonicWall|StackHawk|Symantec|Trend Micro|Trivy|TryHackMe|VirusTotal|Wireshark|ZAP|strongSwan|OpenSSL|Firewalla|Quad9|NextDNS|ISC2|CompTIA|Fossa|Chainguard`),

  privacy: list(`Cryptomator|Disroot|ExpressVPN|Mullvad|NordVPN|OpenVPN|Private Internet Access|Proton|Proton Calendar|Riseup|Session|SimpleX|Surfshark|Tails|Tor Browser|Tor Project|Tuta|WireGuard|Ecosia|Kagi|MetaGer|Mojeek|Qwant|Startpage|Swisscows|Tailscale|ZeroTier|Osano|Tarteaucitron|Threema|Migadu`),

  payment: list(`ADP|Afterpay|Brex|Cash App|Conekta|Elavon|FamPay|Fawry|Kueski|Lydia|MoneyGram|Payoneer|Paysafe|Paytm|PagSeguro|PhonePe|PicPay|Pix|QIWI|Redsys|Samsung Pay|SumUp|Venmo|Viva Wallet|WebMoney|Western Union|Xendit|Zelle|Zilch|Revolut|Wise|Square|Paddle|Lemon Squeezy|Stripe|Contactless Payment|SEPA|Monzo|N26|Starling Bank|bunq|Nubank|Tide`),

  crypto: list(`Alchemy|ARK Ecosystem|BNB Chain|ENS|Hedera|Helium|NEAR|Optimism|Parity Substrate|Polkadot|Stellar|Sui|thirdweb|Trezor|WalletConnect|Steem|CoinMarketCap`),

  communications: list(`Agora|Asterisk|ChatBot|Chatwoot|Dovecot|GMX|Gitter|GroupMe|HEY|iMessage|Kamailio|KakaoTalk|Kik|Libera.Chat|LINE|mail.com|Mail.Ru|mailbox|Minutemailer|QQ|Revolt.chat|Roundcube|Session|SimpleX|Threema|Viber|Vonage|VoIP.ms|WEB.DE|Wire|Zalo|Zoiper|Linphone|Mumble|TeamSpeak|Jitsi|BigBlueButton|Google Messages|ICQ|Guilded|Cinny|Element|Fluxer|Mattermost|Rocket|ntfy|Pushbullet`),

  social: list(`about.me|BeReal|Clubhouse|Dailymotion|Diaspora|Farcaster|Firefish|Flickr|GNU social|Imgur|LiveJournal|Meetup|MeWe|Micro.blog|Nextdoor|niconico|Odnoklassniki|Pixelfed|Plurk|Polywork|Quora|Qzone|Renren|Sina Weibo|Tumblr|Xiaohongshu|Xing|Viadeo|Zhihu|Bilibili|Kuaishou|Vimeo Livestream|YouTube Shorts|YouTube Studio|Facebook Live|Linktree|Bluesky|Lemmy|Wykop|Habr|V2EX|Qiita|Zenn|Juejin|CSDN|teratail|Velog|Hashnode|Showwcase|Peerlist|Product Hunt|Indie Hackers|Lobsters|Slashdot|Digg|MetaFilter|Kred|Gravatar|Hatena Bookmark|Pinboard|Instapaper`),

  community: list(`Advent Of Code|AlternativeTo|Exercism|Frontend Mentor|Hack Club|Hackster|Hackaday|IndieWeb|Lobsters|Open Source Initiative|Stack Exchange|Server Fault|Super User|StackShare|The Odin Project|Fireship|freeCodeCamp|CodeNewbie|Codewars|CodinGame|CodeChef|Codeforces|HackerEarth|LintCode|Luogu|Sphere Online Judge|solved.ac|StopStalk|Topcoder|CheckiO|CodeCrafters|Kaggle|Devpost|Major League Hacking|Google Summer of Code|roadmap.sh|Awesome Lists|The Algorithms|devRant|Gitconnected`),

  browser: list(`Brave|Firefox Browser|Helium Browser|GNU IceCat|Opera GX|Tor Browser|Vivaldi|Chrome Web Store|Ecosia`),

  education: list(`365 Data Science|ACM|Coding Ninjas|Codio|Crehana|Educative|FutureLearn|GeeksforGeeks|Great Learning|Hexlet|HTML Academy|Hyperskill|Instructure|Jovian|Kahoot!|Khan Academy|LabEx|Moodle|O'Reilly|Packt|Pearson|PrepBytes|Progate|Qwiklabs|Quizlet|Scrimba|SitePoint|Smashing Magazine|Sololearn|Symbolab|Treehouse|Unacademy|Overleaf|CSS Wizardry|InfoQ|Linux Professional Institute|Scrum Alliance|Coursera|Udemy|Udacity|edX|Mendeley|Zotero`),

  music: list(`1001Tracklists|Apple Podcasts|Audioboom|Audiomack|Bandcamp|BandLab|Bandsintown|Beatport|BeatStars|Deezer|Distrokid|Genius|hearthis.at|iHeartRadio|Last.fm|Mixcloud|MusicBrainz|Napster|NetEase Cloud Music|Pandora|Podcast Index|ReverbNation|Shazam|Songkick|Spreaker|Traxsource|Roon|Bitwig|Steinberg|Reason Studios|Cycling '74|Guitar Pro|Ardour|LMMS|Pro Tools|Audacity|Pocket Casts|Overcast|AntennaPod|Podcast Addict|Castro|Player FM|Castbox`),

  automation: list(`Apache Airflow|Node-RED|Prefect|UiPath|Zapier|n8n|IFTTT|Make|Home Assistant Community Store|openHAB|ioBroker|Homebridge|ESPHome|Tasmota|Zigbee2MQTT|SmartThings|Shelly|Rundeck`),

  hardware: list(`Adafruit|Arm Keil|Espressif|M5Stack|micro:bit|Nordic Semiconductor|NXP|QMK|Raspberry Pi|SiFive|SparkFun|STMicroelectronics|Voron Design|OctoPrint|Synology|QNAP|Ubiquiti|MikroTik|GL.iNet|Keenetic|OpenWrt|OPNsense|pfSense|FRITZ!|TP-Link|NETGEAR|Linksys|Framework|System76|TUXEDO Computers|Purism|Fairphone|Analogue|Wacom|TourBox|Elgato|Arduino|LTspice|Multisim|EasyEDA|Proteus|Inductive Automation|Rockwell Automation|B&R Automation|Schneider Electric|Siemens|Supermicro|Bluetooth|NFC|Zigbee|MQTT|Qi|iBeacon|Tile|Philips Hue|LIFX|tado°|Twinkly|Wyze|Ring|Arlo|Imou|Kasa Smart|Google Home|Google Cardboard|HTC Vive|Oculus|SideQuest|TRMNL|RISC-V|Snapdragon|MediaTek|Edge Impulse`),

  iot: list(`Home Assistant Community Store|Homebridge|ioBroker|openHAB|ESPHome|Tasmota|Zigbee2MQTT|Zigbee|SmartThings|Shelly|MQTT|HiveMQ|Eclipse Mosquitto|Philips Hue|LIFX|tado°|Twinkly|Wyze|Kasa Smart|Ring|Arlo|Imou|Google Home|Traccar|Matternet`),

  "operating-systems": [],
};

/** Operating systems, desktops and window managers: software developers target and integrate with. */
KEEP.software.push(
  ...list(`AlmaLinux|Artix Linux|Asahi Linux|AtlasOS|CachyOS|deepin|elementary|EndeavourOS|GrapheneOS|HarmonyOS|KaiOS|Kali Linux|KDE neon|KDE Plasma|Kubuntu|LineageOS|Lubuntu|NetBSD|NixOS|Nobara Linux|Omarchy|OpenBSD|openSUSE|OpenWrt|Parrot Security|Qubes OS|ReactOS|Redox|Resurrection Remix OS|Sailfish OS|Slackware|Solus|Ubuntu MATE|Void Linux|Xubuntu|Zorin|BSD|Wear OS|Cinnamon|XFCE|X.Org|Wayland|Hyprland|i3|Sway|awesomeWM|bspwm|dwm|yabai|suckless|EPEL|Ubuntu|Debian`),
);
delete KEEP["operating-systems"];

/**
 * Left out for what they are, not for being consumer brands. Also left out by
 * default (not listed in KEEP), named here so the report gives their reason.
 */
export const EXCLUDED = {
  "adult, dating or mature content": list(`OnlyFans|Fur Affinity|Furry Network|Weasyl|okcupid|Tinder|Badoo|Picrew`),
  gambling: list(`Betfair|Paddy Power`),
  "imageboards and controversial platforms": list(`4chan|9GAG|Rumble|Odysee|LBRY|Bastyon|Linkvertise|Honeygain|Pi Network|Triller|TrillerTV`),
  "alcohol and tobacco": list(`Jameson|Carlsberg Group|Untappd|Vivino`),
  "speculative coins, mining and exchanges": list(`Rarible|Decentraland|Blockchain.com|Ripple|ICON|Fantom|Basic Attention Token|Bitcoin Cash|Bitcoin SV|Zcash|NiceHash|KuCoin|OKX|WazirX|ZebPay|YouHodler|Uphold|Robinhood`),
};

/** Tools and services checked a second time in the list of left-out brands. */
const SECOND_PASS = {
  privacy: `1.1.1.1|CryptPad`,
  hosting: `1Panel|iCloud|MediaFire|NetApp|D-Wave Systems`,
  database: `4D|Elastic Stack`,
  design: `99designs|Ansys|Comsol|Eagle|Envato|DeviantArt|Visual Paradigm|LightBurn|LabVIEW|Scilab|QGIS|OsmAnd`,
  devtool: `Anaconda|Astral|Bit|Jira Software|Local|Nextflow|nf-core|Pastebin|Perforce|Progress|XO|Launchpad|OOMOL`,
  devops: `Apache Guacamole|BMC Software|F5|Google Container Optimized OS|PDQ|Elastic Cloud`,
  analytics: `Carto|Posit|TradingView`,
  monitoring: `Change Detection|Fing|Elastic Stack`,
  payment: `Circle`,
  education: `CircuitVerse`,
  software: `Citrix|MacPaw|Answer|Scrapbox|Veritas|Flat`,
  integrations: `Autentique|DATEV|LimeSurvey|Radar|Slides|Yelp|Planet|RTM|Alamy|Depositphotos|Dreamstime|Issuu`,
  library: `Gurobi|OpenTUI|remark|SVG.js|ROOT|Vega|Photon|Accusoft`,
  ai: `Google Assistant|Google Lens|Immersive Translate|Lightning|Neptune`,
  cybersecurity: `Google Chronicle|Socket|Aqua`,
  compiler: `LLVM`,
  testing: `Moq`,
  platform: `Kodular|Wikimedia Foundation|dblp|INSPIRE|Open Access`,
  community: `OSGeo|Viblo|XDA Developers`,
  cms: `WPExplorer`,
  music: `Discogs`,
  entertainment: `The Movie Database|IGDB`,
  framework: `Aspire`,
  language: `Reason`,
  automation: `Kofax`,
  authentication: `Magic`,
  hardware: `Juniper Networks`,
  crypto: `R3`,
  social: `Elk`,
};
for (const [category, titles] of Object.entries(SECOND_PASS)) (KEEP[category] ??= []).push(...list(titles));
