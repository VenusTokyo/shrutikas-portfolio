import Head from 'next/head';
import Image from 'next/image';
import Steps, { Step } from '../sections/blog/Steps';
import { Beside, Code, Cutout, Download, Loop, More, Oops, Out, Pair, Parts, Screenshot, Todo, Video, WhatIs } from '../sections/blog/blocks';
import { Placement, Wiring } from './hair-clip/Breadboard';
import { BatteryPlan, Soldering, TestScreens } from './hair-clip/Diagrams';
import arduinoBoards from './hair-clip/arduino-boards.webp';
import arduinoDownload from './hair-clip/arduino-download.webp';
import arduinoPort from './hair-clip/arduino-port.webp';
import boardBack from './hair-clip/board-back.webp';
import boardFront from './hair-clip/board-front.webp';
import boardOnPins from './hair-clip/board-on-breadboard.webp';
import breadboard from './hair-clip/breadboard.webp';
import jumperWires from './hair-clip/jumper-wires.webp';
import loosePins from './hair-clip/pins.webp';
import screenBack from './hair-clip/screen-back.webp';
import screenFront from './hair-clip/screen-front.webp';
import wiredBoard from './hair-clip/wired-board.webp';
import wiredScreen from './hair-clip/wired-screen.webp';
import wiredUp from './hair-clip/wiring.webp';
import phonePage from './hair-clip/phone-page.webp';

// The photos of the parts have had their backgrounds cut away, so they are WebP
// with transparency. The two moving ones live in public/blog/hair-clip/.
//
// The code lives in the GitHub repo below, not here: the sketch that ran on the board, with the Wi-Fi password swapped for a placeholder and the
// waiting cat redrawn (the first one came from a GIF off the internet).

const REPO = 'https://github.com/VenusTokyo/digital-hair-clip';

// Also in the repo as screen_test/screen_test.ino. Change both together.
const TEST_SKETCH = `
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>

// Which ESP32 pin each screen wire goes to
#define TFT_SCK   4
#define TFT_MOSI  6
#define TFT_CS    7
#define TFT_DC    3
#define TFT_RST  10

Adafruit_ST7735 tft = Adafruit_ST7735(&SPI, TFT_CS, TFT_DC, TFT_RST);

int x = 64, y = 80;   // where the ball is
int dx = 3, dy = 2;   // how far it moves each time
const int R = 10;     // how big it is

void setup() {
  SPI.begin(TFT_SCK, -1, TFT_MOSI, TFT_CS);
  tft.initR(INITR_BLACKTAB);
  tft.setRotation(0);

  // 1. Three colours
  tft.fillScreen(ST77XX_RED);   delay(700);
  tft.fillScreen(ST77XX_GREEN); delay(700);
  tft.fillScreen(ST77XX_BLUE);  delay(700);

  // 2. Some text
  tft.fillScreen(ST77XX_BLACK);
  tft.setTextColor(ST77XX_WHITE);
  tft.setTextSize(2);
  tft.setCursor(10, 60);
  tft.print("Hello!");
  delay(1500);
  tft.fillScreen(ST77XX_BLACK);
}

void loop() {
  // 3. A bouncing ball: rub it out, move it, draw it again
  tft.fillCircle(x, y, R, ST77XX_BLACK);
  x += dx;
  y += dy;
  if (x <= R || x >= tft.width()  - R) dx = -dx;
  if (y <= R || y >= tft.height() - R) dy = -dy;
  tft.fillCircle(x, y, R, ST77XX_MAGENTA);
  delay(20);
}
`;


const PHOTO_PAIR = '(max-width: 768px) 40vw, 320px';

const KIT = [
  ['ESP32-C3 SuperMini', boardFront, 'The ESP32-C3 SuperMini, a small black circuit board with a USB port, held in a palm'],
  ['TFT display', screenFront, 'The 1.8 inch TFT display on its red circuit board'],
  ['Breadboard', breadboard, 'A white breadboard with columns a to j and rows 1 to 30'],
  ['Jumper wires: a pin at one end, a hole at the other', jumperWires, 'A ribbon of coloured jumper wires, with metal pins on one end and black sockets on the other'],
];

// Worded the way people type them into a search box, exact error messages and all.
// Shown at the end of the post, and handed to search engines as plain answers.
const FIXES = [
  {
    q: 'ESP32-C3 upload stops at "Failed to start stub flasher"',
    a: "Put the board in upload mode: hold BOOT, tap RST, let go of BOOT, then upload again. If it still stops there, upload without the stub flasher. On Windows, the flash.bat file in my code does that for you.",
    step: 'upload-fails',
  },
  {
    q: 'New ESP32-C3 SuperMini keeps connecting and disconnecting',
    a: "It usually isn't broken. A new board can have no program on it, so it keeps restarting. Hold BOOT, tap RST and let go of BOOT. It stays connected, and you can upload your first program.",
    step: 'computer',
  },
  {
    q: 'ST7735 screen is blank or white',
    a: 'If there is no light at all, check the VCC, GND and LED wires. If it lights up but stays empty, check CS, RESET, A0, SDA and SCK.',
    step: 'test-screen',
  },
  {
    q: 'ST7735 screen shows wrong colours or noise along an edge',
    a: 'In the code, change INITR_BLACKTAB to INITR_GREENTAB or INITR_REDTAB, then upload again. These screens come in slightly different versions.',
    step: 'test-screen',
  },
  {
    q: '192.168.4.1 won\'t open on my phone',
    a: 'Check your phone is on the HairClip Wi-Fi, type http:// in front of the number, and turn off mobile data for a moment. "No internet" is normal, so stay connected.',
    step: 'send-gif',
  },
];

const QUESTIONS = [
  {
    q: 'Which ESP32-C3 pins does the ST7735 screen connect to?',
    a: 'VCC to 5V, GND to G, CS to 7, RESET to 10, A0 (also called DC) to 3, SDA to 6, SCK to 4 and LED to 3.3.',
  },
  {
    q: 'Can I wear it in my hair now?',
    a: 'Not yet. This makes the screen, the phone control and the GIFs work. The battery, case and clip come next.',
  },
  {
    q: 'Do I need to know how to code?',
    a: 'No. You copy one program, download the other, and change one line: your password.',
  },
  {
    q: 'How much does a DIY digital hair clip cost?',
    a: "The ESP32, screen, breadboard and wires came to about ₹660 on Robocraze in December 2026, before delivery. The USB cable and soldering things are extra if you don't have them.",
  },
  {
    q: 'Do I need an app or the internet?',
    a: "You need the internet to set up your computer. After that, no. Your phone joins the clip's own Wi-Fi and opens a page in the browser, so there's no app to install.",
  },
];

const ANSWERS = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [...FIXES, ...QUESTIONS].map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

/** A looping picture from public/blog/hair-clip/, still for anyone who wants less motion. */
const Gif = ({ name, w, h, alt }) => (
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={`/blog/hair-clip/${name}-still.webp`} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/blog/hair-clip/${name}.webp`} alt={alt} width={w} height={h} loading="lazy" className="h-auto w-full" />
  </picture>
);

/** What the little screen shows, drawn at its real 4:5 shape. */
const ClipScreen = ({ children, caption, centred }) => (
  <figure>
    <div className="mx-auto w-44 rounded-xl bg-ink p-3">
      <div className={`flex aspect-[4/5] flex-col items-center bg-white ${centred ? 'justify-center' : 'pt-1'}`}>{children}</div>
    </div>
    <figcaption className="mx-auto mt-3 max-w-[14em] text-center font-gochi text-xl leading-snug text-charcoal">{caption}</figcaption>
  </figure>
);

export default function HairClip() {
  return (
    <>
      <Head>
        <script key="answers" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ANSWERS) }} />
      </Head>
      <Parts
        items={[
          { name: 'ESP32-C3 SuperMini', href: 'https://robocraze.com/products/esp32-c3-super-mini-development-board-unsoldered', more: ' (preferably a soldered one)' },
          { name: 'TFT display', href: 'https://robocraze.com/products/1-8-inch-tft-lcd-module', more: ', 1.8 inch, 128 × 160, with an ST7735 chip' },
          { name: 'Breadboard', href: 'https://robocraze.com/products/half-breadboard' },
          { name: 'Male-to-female jumper wires', href: 'https://robocraze.com/products/f2m-jumper-wires-20cm-40pcs', more: ' (you need 8)' },
          'A USB-C cable that carries data, not just charging',
          'A computer and a phone',
          'A soldering iron and solder, if your ESP32 comes unsoldered like the linked one',
        ]}
        photo={
          <div className="mx-auto grid w-full max-w-[250px] grid-cols-2 gap-x-6 gap-y-6 md:max-w-[340px] md:gap-x-9">
            {KIT.map(([name, src, alt]) => (
              <figure key={name}>
                <Cutout src={src} alt={alt} sizes="160px" />
                <figcaption className="mt-2 text-center font-gochi text-lg leading-tight">{name}</figcaption>
              </figure>
            ))}
          </div>
        }
      />
      <Steps
        finishTitle="It works!"
        finish={
          <>
            <Video
              src="/blog/hair-clip/prototype.mp4"
              poster="/blog/hair-clip/prototype-poster.webp"
              w={1280}
              h={720}
              label="The working prototype: a GIF is picked on the phone, sent to the clip, and plays on the small screen"
              caption="Pick a GIF, send it, and there it is. (No sound.)"
            />
            <div className="space-y-4">
              <p>
                And that&apos;s the entire prototype, every step you need. It lives on a breadboard and runs off a USB
                cable. The actual wearable clip needs a few other things, and I&apos;ll be posting those soon.
              </p>
              <h3 className="font-gochi text-[34px] leading-none">What the wearable clip still needs</h3>
              <ul className="max-w-[38em] list-disc space-y-1 pl-6 marker:text-ocean">
                <li>Run it from a small battery with an on/off switch.</li>
                <li>Swap the breadboard for short soldered wires.</li>
                <li>Make a flat case and fix it to a clip.</li>
              </ul>
            </div>
            <BatteryPlan />
            <WhatIs term="Why not just plug a battery in?">
              A small LiPo battery gives anything up to 4.2 volts, and that is too much for the board&apos;s 3V3 pin.
              These batteries can also catch fire if they are shorted or pierced, so I&apos;m taking that part slowly.
            </WhatIs>
            <WhatIs term="Want to make it better?">
              The code is <Out href={REPO}>on GitHub</Out>. Tell me there if something doesn&apos;t work, or add your own
              ideas for everyone to use.
            </WhatIs>
            <h3 className="font-gochi text-[34px] leading-none">Problems and quick fixes</h3>
            {FIXES.map(({ q, a, step }) => (
              <More key={q} title={q}>
                <p className="max-w-[38em]">
                  {a}{' '}
                  <a href={`#${step}`} className="font-bold text-[#2f6ea9] underline underline-offset-4">
                    See that step
                  </a>
                </p>
              </More>
            ))}
            <h3 className="font-gochi text-[34px] leading-none">Quick questions</h3>
            {QUESTIONS.map(({ q, a }) => (
              <More key={q} title={q}>
                <p className="max-w-[38em]">{a}</p>
              </More>
            ))}
          </>
        }
      >
        <Step title="Meet the parts">
          <WhatIs term="The short version">
            Join a 1.8 inch TFT display to an ESP32-C3 SuperMini with eight wires, upload my free code with Arduino IDE,
            then send it a GIF from your phone&apos;s browser.
          </WhatIs>
          <WhatIs term="What's a digital hair clip?">
            A hair clip with a tiny screen on it, so you can wear a picture, a GIF or your mood. A small computer behind
            the screen runs it, and you pick what it shows from your phone.
          </WhatIs>
          <WhatIs term="And a cyberdeck?">
            A little computer you build and decorate yourself. Think of this as its tiny cousin for your hair.
          </WhatIs>
          <WhatIs term="What's an ESP32?">
            A computer about the size of a postage stamp. It runs one program, over and over, and it has Wi-Fi built in.
          </WhatIs>
          <WhatIs term="What does the screen do?">
            It&apos;s a TFT, which is a kind of colour screen. This one is 128 dots wide and 160 dots tall. It can&apos;t think for itself, so the ESP32 tells it what colour
            each dot should be.
          </WhatIs>
          <p>Turn both over and you&apos;ll find a name next to every pin. Those names are how you know what goes where.</p>
          <div className="max-w-[640px]">
            <Pair>
              <Cutout src={boardBack} alt="Back of the ESP32, with pins marked 5V, G, 3.3, 4, 3, 2, 1, 0 on one side and 5, 6, 7, 8, 9, 10, 20, 21 on the other" sizes={PHOTO_PAIR} caption="Back of the ESP32" />
              <Cutout src={screenBack} alt="Back of the screen, with pins marked VCC, GND, CS, RESET, A0, SDA, SCK and LED" sizes={PHOTO_PAIR} caption="Back of the screen" />
            </Pair>
          </div>
          <WhatIs term="Do I need this exact screen?">
            No, it&apos;s just one I found online. Another size is fine if it&apos;s a colour screen, because a
            monochrome one only shows a single colour. The code here fits mine, so a different screen means changing the code.
          </WhatIs>
        </Step>

        <Step title="Solder on the pins" skip="skip if yours are already soldered">
          <p>
            Mine came loose, like these, and I had a soldering iron so I put them on myself.
          </p>
          <div className="max-w-[640px]">
            <Pair>
              <Cutout src={loosePins} alt="Two loose strips of eight metal pins on a palm" sizes={PHOTO_PAIR} caption="The loose pins" />
              <Cutout src={boardOnPins} alt="The ESP32 sitting on its pins in the breadboard, USB port at the top" sizes={PHOTO_PAIR} caption="Resting on its pins, before soldering" />
            </Pair>
          </div>
          <WhatIs term="What's soldering?">
            Melting a soft metal, called solder, so it joins two bits of metal together. Here it joins each pin to the board.
          </WhatIs>
          <Soldering />
          <p>
            If solder joins two pins together, heat it again and drag the extra away. The iron gets hot enough to burn
            you, so never touch the metal part. Work near an open window and wash your hands after.
          </p>
          <p>First time? Watch someone do it before you start:</p>
          <ul className="max-w-[38em] list-disc space-y-2 pl-6 marker:text-ocean">
            <li>
              <Out href="https://www.youtube.com/shorts/PbAXsy-kIVU">Soldering header pins</Out>, a YouTube Short by Nathan
              Kent. It&apos;s this exact job.
            </li>
            <li>
              <Out href="https://www.youtube.com/watch?v=Qps9woUGkvI">Soldering for beginners in five steps</Out>, a longer
              video by oneTesla.
            </li>
            <li>
              <Out href="https://learn.adafruit.com/how-to-solder-headers">Adafruit&apos;s guide</Out>, if you&apos;d rather
              read. It has photos of every part.
            </li>
          </ul>
          <More title="Check your soldering before you plug in">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>No solder should touch two pins at once. Look hardest at 5V and G, which sit next to each other.</li>
              <li>A lumpy or cracked joint may not be holding. Heat it again until it flows.</li>
              <li>Don&apos;t skip soldering and rest the board on loose pins. The connection comes and goes, and so does your screen.</li>
            </ul>
          </More>
        </Step>

        <Step title="Put the ESP32 on the breadboard">
          <p>Keep the USB cable unplugged. Line the pins up as drawn, then press down evenly until the board sits flat.</p>
          <Placement />
          <WhatIs term="How does a breadboard work?">
            Holes a to e in the same row are joined inside, and so are f to j. A wire in any of them reaches the pin in
            that row. The gap in the middle keeps the two sides apart.
          </WhatIs>
          <More title="Check before you plug in">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>The board has to sit across the middle gap. With both rows of pins on the same side, left and right pins get joined and short out.</li>
              <li>No pin should be in the long + and − strips down the edges.</li>
              <li>Look for bent pins that folded under instead of going in.</li>
            </ul>
          </More>
        </Step>

        <Step title="Connect the screen">
          <p>
            Keep the USB cable unplugged until all eight wires are in. The screen doesn&apos;t go in the breadboard. Slide the female end of each wire onto a screen pin, then push
            the male end into the breadboard hole.
          </p>
          <Wiring />
          <p>Here&apos;s mine up close, both ends:</p>
          <div className="grid max-w-[760px] items-end gap-8 sm:grid-cols-[1.75fr_1fr]">
            <Cutout
              src={wiredBoard}
              alt="The ESP32 on the breadboard with its USB cable in. White, grey, purple, blue and orange wires go in on the right; yellow, brown and red on the left."
              sizes="(max-width: 640px) 80vw, 460px"
              className="aspect-[1100/1087]"
              caption="The breadboard end"
            />
            <Cutout
              src={wiredScreen}
              alt="The back of the screen with its eight wires on. From VCC to LED: white, grey, brown, red, orange, yellow, blue, purple."
              sizes="(max-width: 640px) 60vw, 270px"
              className="mx-auto aspect-[675/1645] w-3/5 sm:w-full"
              caption="The screen end"
            />
          </div>
          <WhatIs term="What are all these wires for?">
            VCC and GND carry power. LED lights the screen from behind. The other five carry the picture and tell the
            screen when to listen.
          </WhatIs>
          <p>
            Check VCC and GND twice, because swapping them can kill the screen. If yours isn&apos;t the same as mine,
            check that its VCC can take 5V too.
          </p>
          <Cutout
            src={wiredUp}
            alt="The finished prototype: eight coloured wires arching from the ESP32 on the breadboard to the pins on the screen"
            sizes="(max-width: 768px) 80vw, 560px"
            className="mx-auto aspect-[1200/1480] max-w-[560px]"
            caption="The whole thing together. I used other wire colours this time, and it works the same."
          />
        </Step>

        <Step id="computer" title="Get your computer ready" skip="skip if Arduino IDE, the ESP32 boards and the screen library are already set up">
          <p>You write the program on your computer, then send it to the ESP32 over USB. Arduino IDE is a free app that does both.</p>
          <Todo>
            <li>
              Go to the <Out href="https://www.arduino.cc/en/software/">Arduino download page</Out>, scroll to{' '}
              <b>Arduino IDE</b>, pick your computer and press <b>Download</b>. Install it like any other app, then open it.
              <div className="py-3">
                <Screenshot src={arduinoDownload} alt="The Arduino IDE part of the download page, with the Download button circled" />
              </div>
            </li>
            <li>
              Click the <b>board icon</b> on the left to open Boards Manager. Search for <b>esp32</b> and install the one
              by <b>Espressif Systems</b>. It&apos;s a big download.
              <div className="py-3">
                <Screenshot
                  src={arduinoBoards}
                  className="max-w-[400px]"
                  alt="Boards Manager with esp32 in the search box, and the esp32 by Espressif Systems entry circled"
                  caption="Mine says Remove because it's already installed. Yours will say Install."
                />
              </div>
            </li>
            <li>
              Click the <b>books icon</b> below it to open Library Manager. Search for <b>Adafruit ST7735</b> and install{' '}
              <b>Adafruit ST7735 and ST7789 Library</b>. When it asks about extras, choose <b>Install all</b>. That adds{' '}
              <b>Adafruit GFX Library</b>, which you need too.
            </li>
            <li>Plug in the ESP32.</li>
            <li>
              Click <b>Select Board</b> at the top, then <b>Select other board and port</b>. Choose{' '}
              <b>ESP32C3 Dev Module</b> and the port that appeared when you plugged it in, then press <b>OK</b>.
              <div className="py-3">
                <Screenshot
                  src={arduinoPort}
                  alt="The board and port window, with ESP32C3 Dev Module and COM3 circled"
                  caption="My port is COM3. Yours may have another number."
                />
              </div>
            </li>
          </Todo>
          <WhatIs term="What's a port?">
            The name your computer gives to the USB socket your ESP32 is plugged into. Pick the wrong one and the program
            has nowhere to go. Not sure? Unplug the ESP32 and see which name disappears.
          </WhatIs>
          <Oops title="Does your ESP32 keep connecting and disconnecting?">
            <p>
              Mine did. It doesn&apos;t mean your ESP32 is broken. A brand new one can have no program on it, so it keeps
              restarting, and your computer sees it come and go. Put it in upload mode by hand:
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-6 marker:font-gochi marker:text-xl">
              <li>Plug in the USB cable.</li>
              <li>Press and hold <b>BOOT</b>.</li>
              <li>While holding it, press and let go of <b>RST</b>.</li>
              <li>Let go of <b>BOOT</b>.</li>
            </ol>
            <p className="mt-3">
              Now it waits quietly for a program. Pick the port again, because its number can change. Once you&apos;ve
              uploaded something, press <b>RST</b> to start it.
            </p>
          </Oops>
          <WhatIs term="What do BOOT and RST do?">
            RST restarts the board. Holding BOOT while it restarts tells it to wait for a new program instead of running
            the old one. Both buttons are just below the USB port.
          </WhatIs>
          <More title="It still won&apos;t stay connected">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>Hold <b>BOOT</b> while you plug the cable in, then let go.</li>
              <li>Try another USB cable. Some only charge and can&apos;t carry data.</li>
              <li>Plug straight into the computer, not through a USB hub.</li>
              <li>Unplug it, lift the board out of the breadboard and try it alone on something dry that isn&apos;t metal, like cardboard. If it&apos;s steady there, look for a loose, bent or misplaced pin.</li>
            </ul>
          </More>
          <WhatIs term="What's a library?">
            Code someone else already wrote. These two know how to talk to the screen, so we can just say &quot;draw a
            circle&quot;.
          </WhatIs>
        </Step>

        <Step id="test-screen" title="Test the screen">
          <p>
            Start small, so you know the wiring is right. In Arduino IDE, choose <b>File</b>, then <b>New Sketch</b>.
            (A sketch is just Arduino&apos;s word for a program.) Replace everything in it with this, and press the arrow
            button to upload.
          </p>
          <Code>{TEST_SKETCH}</Code>
          <Beside
            photo={
              <Loop
                src="/blog/hair-clip/first-program.webp"
                still="/blog/hair-clip/first-program-still.webp"
                w={543}
                h={890}
                alt="The screen showing the word Hello, then a ball bouncing around"
                caption="My first program running"
                className="w-[230px]"
              />
            }
          >
            <p>You should see these, one after another:</p>
            <TestScreens />
            <p>The black background looks blue in my video. That&apos;s the camera.</p>
          </Beside>
          <More title="My screen is blank or looks wrong">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>No light at all: check the VCC, GND and LED wires.</li>
              <li>Lit up but empty: check the other five wires against the drawing.</li>
              <li>
                Odd colours or a strip of noise along an edge: change <code>INITR_BLACKTAB</code> to{' '}
                <code>INITR_GREENTAB</code> or <code>INITR_REDTAB</code>. These screens come in slightly different
                versions.
              </li>
            </ul>
          </More>
        </Step>

        <Step id="upload-fails" title="If the upload fails" skip="skip if yours worked">
          <p>Mine did.</p>
          <Oops title="Where I got stuck: &quot;Failed to start stub flasher&quot;">
            <p>
              The computer could see my ESP32, but every upload stopped at that message. It looked like a broken board. It wasn&apos;t.
            </p>
          </Oops>
          <p>
            First, put the board into upload mode again: hold <b>BOOT</b>, tap <b>RST</b>, let go of <b>BOOT</b>. Check the
            port, then upload. If that works, press <b>RST</b> to start your program.
          </p>
          <WhatIs term="What's a stub flasher?">
            A tiny helper program that gets sent over first to make uploading faster. On my board the helper
            wouldn&apos;t start, so the fix was to upload without it.
          </WhatIs>
          <More title="Still stuck? Upload without the helper (Windows)">
            <p>
              The download in the next step has <code>flash.bat</code> in its <code>hair_clip_wifi</code> folder. It&apos;s a
              small file that does this for you.
            </p>
            <Todo>
              <li>Open the sketch in Arduino IDE and choose <b>Sketch</b>, then <b>Export Compiled Binary</b>.</li>
              <li>
                Open <code>flash.bat</code> in Notepad. Check the port and the two version numbers match yours, and save.
              </li>
              <li>Close the Serial Monitor, then double-click <code>flash.bat</code>.</li>
              <li>&quot;Hash of data verified&quot; means it worked. Press <b>RST</b> to start your program.</li>
            </Todo>
            <p>
              To use it with the test sketch, put a copy of <code>flash.bat</code> in that sketch&apos;s folder. It&apos;s
              written for the ESP32-C3, so don&apos;t use it on other boards.
            </p>
          </More>
          <More title="flash.bat isn&apos;t working">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li><b>Port is busy:</b> close Arduino IDE completely, since it can hold on to the port.</li>
              <li><b>Can&apos;t connect:</b> put the board in upload mode and run it again. Check the port number hasn&apos;t changed.</li>
              <li><b>File not found:</b> export the sketch first, so there&apos;s a <code>build</code> folder. The sketch&apos;s folder and its <code>.ino</code> file need the same name.</li>
              <li><b>It worked before:</b> an update to the esp32 boards changes the two version numbers, so edit them in <code>flash.bat</code>.</li>
              <li><b>It opens in Notepad:</b> it was saved as <code>flash.bat.txt</code>. Save it again with &quot;Save as type&quot; set to &quot;All files&quot;.</li>
            </ul>
          </More>
        </Step>

        <Step title="Put the real program on it">
          <p>This is the one that plays pictures and GIFs.</p>
          <Download href={REPO}>Get the code on GitHub</Download>
          <Todo>
            <li>On that page, press the green <b>Code</b> button, then <b>Download ZIP</b>. You don&apos;t need an account.</li>
            <li>Unzip it and open the <code>hair_clip_wifi</code> folder. Keep the files inside together.</li>
            <li>Open <code>hair_clip_wifi.ino</code> in Arduino IDE.</li>
            <li>
              Near the top, change <code>pick-your-own</code> to a new password. It needs at least 8
              characters. The screen shows it when it starts, so don&apos;t use one you use anywhere else.
            </li>
            <li>Upload it the way that worked for you last time.</li>
          </Todo>
          <Beside
            photo={
              <ClipScreen caption="Mine shows these two. The download comes with a different cat.">
                <Gif name="waiting-cats" w={384} h={327} alt="An orange cat and a grey cat chasing each other in a circle" />
                <span className="font-mono text-[10px] text-[#884ab0]">Waiting for a picture</span>
                <span className="mt-1 font-mono text-[10px] text-[#20b048]">WiFi: ON</span>
              </ClipScreen>
            }
          >
            <p>
              First you&apos;ll see a few words about how it started, then the Wi-Fi name and password. After that, a cat animation keeps you company until
              you send your first picture.
            </p>
          </Beside>
          <More title="It keeps restarting">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>Look at the start screen. &quot;LOW POWER (brownout)&quot; means it isn&apos;t getting enough power, so your code is fine.</li>
              <li>Try a shorter cable or another USB port, plugged straight into the computer.</li>
            </ul>
          </More>
        </Step>

        <Step id="send-gif" title="Send it a GIF from your phone">
          <Beside
            photo={
              // The page with its preview left empty, so the GIF can move in it.
              <div className="relative">
                <Image
                  src={phonePage}
                  alt="The Hair Clip page on a phone, with buttons to resize and rotate the picture and one to send it"
                  sizes="340px"
                  className="h-auto w-full rounded-md"
                />
                <div className="absolute left-[25.4%] top-[28.5%] w-[49.2%]">
                  <Gif name="pixel-cat" w={480} h={480} alt="In the preview, a white pixel cat tapping its paws" />
                </div>
              </div>
            }
          >
            <Todo>
              <li>In your phone&apos;s Wi-Fi settings, join <b>HairClip</b> with your password.</li>
              <li>If the phone complains there&apos;s no internet, stay connected anyway.</li>
              <li>Open your browser and go to <b>http://192.168.4.1</b></li>
              <li>Choose a photo or GIF, then drag, zoom or turn it until it fits.</li>
              <li>Tap <b>Send to clip</b>.</li>
            </Todo>
            <WhatIs term="Wait, where's the internet?">
              There isn&apos;t any. The ESP32 makes its own little Wi-Fi network and hands your phone this page itself.
            </WhatIs>
            <p>
              Your picture is saved, so it comes back after you unplug it. A new one replaces it. Long GIFs lose some
              frames so they fit. Press{' '}
              <b>BOOT</b> to turn the Wi-Fi off, and again to turn it back on.
            </p>
            <ClipScreen caption="After Send to clip, it plays here." centred>
              <Gif name="pixel-cat" w={480} h={480} alt="The same pixel cat, now playing on the clip's screen" />
            </ClipScreen>
          </Beside>
          <More title="The page won&apos;t open, or it&apos;s stuck on Sending">
            <ul className="list-disc space-y-2 pl-5 marker:text-ocean">
              <li>The very first time, the ESP32 has to set up its storage. Mine got stuck on &quot;Sending...&quot; once. Give it a minute, then try again.</li>
              <li>Type the <code>http://</code> too, or your phone may search for the number instead.</li>
              <li>Turn off mobile data for a moment. Phones like to leave Wi-Fi that has no internet.</li>
              <li>Check you&apos;re still on <b>HairClip</b>, and press <b>BOOT</b> if the screen says the Wi-Fi is off.</li>
            </ul>
          </More>
        </Step>
      </Steps>
    </>
  );
}
