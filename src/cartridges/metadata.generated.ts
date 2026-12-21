import type { CartridgeMetadata } from '../types/cartridge';

export const CARTRIDGE_METADATA: CartridgeMetadata[] = [
  {
    "id": "brainfuck",
    "name": "Brainfuck",
    "category": "esoteric",
    "difficulty": "beginner",
    "featuredRank": 1,
    "dsaConceptTag": "Arrays & Pointers",
    "summary": "Brainfuck gives you eight commands, a long strip of memory cells, and a pointer. Programs move the pointer, change cell values, loop while a cell is not zero, and read or print characters.",
    "dsaTakeaway": "The tape is an array and the pointer is an index. A Brainfuck loop is a while-loop on one array slot, which is the same shape as many interpreters and low-level runtimes.",
    "cheatSheet": [
      {
        "command": ">",
        "label": "Move right",
        "description": "Point at the next cell on the tape.",
        "trySnippet": "++>+<"
      },
      {
        "command": "<",
        "label": "Move left",
        "description": "Point at the previous cell on the tape.",
        "trySnippet": ">+++<+"
      },
      {
        "command": "+",
        "label": "Increment",
        "description": "Add one to the current cell, wrapping 255 back to 0.",
        "trySnippet": "+++++"
      },
      {
        "command": "-",
        "label": "Decrement",
        "description": "Subtract one from the current cell, wrapping 0 to 255.",
        "trySnippet": "+++++--"
      },
      {
        "command": ".",
        "label": "Print",
        "description": "Write the current cell as an ASCII character to the output.",
        "trySnippet": "++++++++[>++++++++<-]>+."
      },
      {
        "command": ",",
        "label": "Read input",
        "description": "Read the next input character into the current cell.",
        "trySnippet": ",."
      },
      {
        "command": "[ ... ]",
        "label": "Loop",
        "description": "Repeat the code inside while the current cell is non-zero.",
        "trySnippet": "+++++[>+++++<-]"
      },
      {
        "command": "[-]",
        "label": "Clear a cell",
        "description": "The common idiom for counting a cell down to zero.",
        "trySnippet": "+++++[-]"
      }
    ],
    "concepts": [
      {
        "id": "ascii",
        "title": "ASCII reference",
        "body": "Brainfuck cells hold byte values. The dot command (.) prints the current value as an ASCII character, so this table turns a cell number into the character you see in the output. Codes 0 to 31 are control characters, 32 to 126 are printable, and 127 is delete.",
        "table": {
          "columns": [
            "Dec",
            "Hex",
            "Char"
          ],
          "rows": [
            [
              0,
              "0x00",
              "NUL"
            ],
            [
              1,
              "0x01",
              "SOH"
            ],
            [
              2,
              "0x02",
              "STX"
            ],
            [
              3,
              "0x03",
              "ETX"
            ],
            [
              4,
              "0x04",
              "EOT"
            ],
            [
              5,
              "0x05",
              "ENQ"
            ],
            [
              6,
              "0x06",
              "ACK"
            ],
            [
              7,
              "0x07",
              "BEL"
            ],
            [
              8,
              "0x08",
              "BS"
            ],
            [
              9,
              "0x09",
              "TAB"
            ],
            [
              10,
              "0x0A",
              "LF"
            ],
            [
              11,
              "0x0B",
              "VT"
            ],
            [
              12,
              "0x0C",
              "FF"
            ],
            [
              13,
              "0x0D",
              "CR"
            ],
            [
              14,
              "0x0E",
              "SO"
            ],
            [
              15,
              "0x0F",
              "SI"
            ],
            [
              16,
              "0x10",
              "DLE"
            ],
            [
              17,
              "0x11",
              "DC1"
            ],
            [
              18,
              "0x12",
              "DC2"
            ],
            [
              19,
              "0x13",
              "DC3"
            ],
            [
              20,
              "0x14",
              "DC4"
            ],
            [
              21,
              "0x15",
              "NAK"
            ],
            [
              22,
              "0x16",
              "SYN"
            ],
            [
              23,
              "0x17",
              "ETB"
            ],
            [
              24,
              "0x18",
              "CAN"
            ],
            [
              25,
              "0x19",
              "EM"
            ],
            [
              26,
              "0x1A",
              "SUB"
            ],
            [
              27,
              "0x1B",
              "ESC"
            ],
            [
              28,
              "0x1C",
              "FS"
            ],
            [
              29,
              "0x1D",
              "GS"
            ],
            [
              30,
              "0x1E",
              "RS"
            ],
            [
              31,
              "0x1F",
              "US"
            ],
            [
              32,
              "0x20",
              "space"
            ],
            [
              33,
              "0x21",
              "!"
            ],
            [
              34,
              "0x22",
              "\""
            ],
            [
              35,
              "0x23",
              "#"
            ],
            [
              36,
              "0x24",
              "$"
            ],
            [
              37,
              "0x25",
              "%"
            ],
            [
              38,
              "0x26",
              "&"
            ],
            [
              39,
              "0x27",
              "'"
            ],
            [
              40,
              "0x28",
              "("
            ],
            [
              41,
              "0x29",
              ")"
            ],
            [
              42,
              "0x2A",
              "*"
            ],
            [
              43,
              "0x2B",
              "+"
            ],
            [
              44,
              "0x2C",
              ","
            ],
            [
              45,
              "0x2D",
              "-"
            ],
            [
              46,
              "0x2E",
              "."
            ],
            [
              47,
              "0x2F",
              "/"
            ],
            [
              48,
              "0x30",
              "0"
            ],
            [
              49,
              "0x31",
              "1"
            ],
            [
              50,
              "0x32",
              "2"
            ],
            [
              51,
              "0x33",
              "3"
            ],
            [
              52,
              "0x34",
              "4"
            ],
            [
              53,
              "0x35",
              "5"
            ],
            [
              54,
              "0x36",
              "6"
            ],
            [
              55,
              "0x37",
              "7"
            ],
            [
              56,
              "0x38",
              "8"
            ],
            [
              57,
              "0x39",
              "9"
            ],
            [
              58,
              "0x3A",
              ":"
            ],
            [
              59,
              "0x3B",
              ";"
            ],
            [
              60,
              "0x3C",
              "<"
            ],
            [
              61,
              "0x3D",
              "="
            ],
            [
              62,
              "0x3E",
              ">"
            ],
            [
              63,
              "0x3F",
              "?"
            ],
            [
              64,
              "0x40",
              "@"
            ],
            [
              65,
              "0x41",
              "A"
            ],
            [
              66,
              "0x42",
              "B"
            ],
            [
              67,
              "0x43",
              "C"
            ],
            [
              68,
              "0x44",
              "D"
            ],
            [
              69,
              "0x45",
              "E"
            ],
            [
              70,
              "0x46",
              "F"
            ],
            [
              71,
              "0x47",
              "G"
            ],
            [
              72,
              "0x48",
              "H"
            ],
            [
              73,
              "0x49",
              "I"
            ],
            [
              74,
              "0x4A",
              "J"
            ],
            [
              75,
              "0x4B",
              "K"
            ],
            [
              76,
              "0x4C",
              "L"
            ],
            [
              77,
              "0x4D",
              "M"
            ],
            [
              78,
              "0x4E",
              "N"
            ],
            [
              79,
              "0x4F",
              "O"
            ],
            [
              80,
              "0x50",
              "P"
            ],
            [
              81,
              "0x51",
              "Q"
            ],
            [
              82,
              "0x52",
              "R"
            ],
            [
              83,
              "0x53",
              "S"
            ],
            [
              84,
              "0x54",
              "T"
            ],
            [
              85,
              "0x55",
              "U"
            ],
            [
              86,
              "0x56",
              "V"
            ],
            [
              87,
              "0x57",
              "W"
            ],
            [
              88,
              "0x58",
              "X"
            ],
            [
              89,
              "0x59",
              "Y"
            ],
            [
              90,
              "0x5A",
              "Z"
            ],
            [
              91,
              "0x5B",
              "["
            ],
            [
              92,
              "0x5C",
              "\\"
            ],
            [
              93,
              "0x5D",
              "]"
            ],
            [
              94,
              "0x5E",
              "^"
            ],
            [
              95,
              "0x5F",
              "_"
            ],
            [
              96,
              "0x60",
              "`"
            ],
            [
              97,
              "0x61",
              "a"
            ],
            [
              98,
              "0x62",
              "b"
            ],
            [
              99,
              "0x63",
              "c"
            ],
            [
              100,
              "0x64",
              "d"
            ],
            [
              101,
              "0x65",
              "e"
            ],
            [
              102,
              "0x66",
              "f"
            ],
            [
              103,
              "0x67",
              "g"
            ],
            [
              104,
              "0x68",
              "h"
            ],
            [
              105,
              "0x69",
              "i"
            ],
            [
              106,
              "0x6A",
              "j"
            ],
            [
              107,
              "0x6B",
              "k"
            ],
            [
              108,
              "0x6C",
              "l"
            ],
            [
              109,
              "0x6D",
              "m"
            ],
            [
              110,
              "0x6E",
              "n"
            ],
            [
              111,
              "0x6F",
              "o"
            ],
            [
              112,
              "0x70",
              "p"
            ],
            [
              113,
              "0x71",
              "q"
            ],
            [
              114,
              "0x72",
              "r"
            ],
            [
              115,
              "0x73",
              "s"
            ],
            [
              116,
              "0x74",
              "t"
            ],
            [
              117,
              "0x75",
              "u"
            ],
            [
              118,
              "0x76",
              "v"
            ],
            [
              119,
              "0x77",
              "w"
            ],
            [
              120,
              "0x78",
              "x"
            ],
            [
              121,
              "0x79",
              "y"
            ],
            [
              122,
              "0x7A",
              "z"
            ],
            [
              123,
              "0x7B",
              "{"
            ],
            [
              124,
              "0x7C",
              "|"
            ],
            [
              125,
              "0x7D",
              "}"
            ],
            [
              126,
              "0x7E",
              "~"
            ],
            [
              127,
              "0x7F",
              "DEL"
            ]
          ]
        }
      }
    ],
    "examples": [
      {
        "id": "simple-addition",
        "title": "Simple Addition (2 + 3)",
        "description": "Two cells hold 2 and 3. The loop drains one into the other, so the final cell is 5.",
        "code": "++>+++<[->+<]"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Builds the ASCII codes for H and I, then prints them back to back.",
        "code": "++++++++[>+++++++++<-]>.+."
      },
      {
        "id": "countdown",
        "title": "Countdown Loop",
        "description": "One cell counts 5 down to 0 while another starts at the ASCII code for 5 and counts down with it.",
        "code": "++++++++++[>+++++<-]>+++<+++++[>.-<-]"
      },
      {
        "id": "hello-world",
        "title": "Hello World!",
        "description": "Nested loops build each ASCII code, then the program prints the whole greeting. It is long, but every chunk is the same pattern.",
        "code": "++++++++++[>+++++++>++++++++++>+++>+<<<<-]>++.>+.+++++++..+++.>++.<<+++++++++++++++.>.+++.------.--------.>+.>."
      }
    ],
    "acceptsInput": true,
    "inputHint": "The comma command reads one character from this buffer.",
    "subCartridges": [
      {
        "id": "standard",
        "name": "Brainfuck (Standard)",
        "badge": "Classic",
        "summary": "Brainfuck gives you eight commands, a long strip of memory cells, and a pointer.",
        "dsaTakeaway": "The tape is an array and the pointer is an index. A loop is a while-loop on one array slot.",
        "cheatSheet": [
          {
            "command": ">",
            "label": "Move right",
            "description": "Point at the next cell on the tape.",
            "trySnippet": "++>+<"
          },
          {
            "command": "<",
            "label": "Move left",
            "description": "Point at the previous cell on the tape.",
            "trySnippet": ">+++<+"
          },
          {
            "command": "+",
            "label": "Increment",
            "description": "Add one to the current cell, wrapping 255 back to 0.",
            "trySnippet": "+++++"
          },
          {
            "command": "-",
            "label": "Decrement",
            "description": "Subtract one from the current cell, wrapping 0 to 255.",
            "trySnippet": "+++++--"
          },
          {
            "command": ".",
            "label": "Print",
            "description": "Write the current cell as an ASCII character to the output.",
            "trySnippet": "++++++++[>++++++++<-]>+."
          },
          {
            "command": ",",
            "label": "Read input",
            "description": "Read the next input character into the current cell.",
            "trySnippet": ",."
          },
          {
            "command": "[ ... ]",
            "label": "Loop",
            "description": "Repeat the code inside while the current cell is non-zero.",
            "trySnippet": "+++++[>+++++<-]"
          },
          {
            "command": "[-]",
            "label": "Clear a cell",
            "description": "The common idiom for counting a cell down to zero.",
            "trySnippet": "+++++[-]"
          }
        ],
        "examples": [
          {
            "id": "simple-addition",
            "title": "Simple Addition (2 + 3)",
            "description": "Two cells hold 2 and 3. The loop drains one into the other, so the final cell is 5.",
            "code": "++>+++<[->+<]"
          },
          {
            "id": "print-hi",
            "title": "Print \"HI\"",
            "description": "Builds the ASCII codes for H and I, then prints them back to back.",
            "code": "++++++++[>+++++++++<-]>.+."
          },
          {
            "id": "countdown",
            "title": "Countdown Loop",
            "description": "One cell counts 5 down to 0 while another starts at the ASCII code for 5 and counts down with it.",
            "code": "++++++++++[>+++++<-]>+++<+++++[>.-<-]"
          },
          {
            "id": "hello-world",
            "title": "Hello World!",
            "description": "Nested loops build each ASCII code, then the program prints the whole greeting. It is long, but every chunk is the same pattern.",
            "code": "++++++++++[>+++++++>++++++++++>+++>+<<<<-]>++.>+.+++++++..+++.>++.<<+++++++++++++++.>.+++.------.--------.>+.>."
          }
        ]
      },
      {
        "id": "ook",
        "name": "Ook!",
        "badge": "Reskin",
        "summary": "Ook! is Brainfuck written with orangutan words. Two Ook tokens make one command.",
        "dsaTakeaway": "A token substitution can change the surface syntax without changing the machine.",
        "cheatSheet": [
          {
            "command": "Ook. Ook?",
            "label": "Move right",
            "description": "One of the eight token pairs.",
            "trySnippet": "Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook. Ook? Ook.",
            "displaySnippet": "Ook. Ook?"
          },
          {
            "command": "Ook! Ook?",
            "label": "Open a loop",
            "description": "The pair maps to [.",
            "trySnippet": "Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook! Ook? Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook! Ook! Ook? Ook!",
            "displaySnippet": "Ook! Ook?"
          },
          {
            "command": "Ook! Ook.",
            "label": "Print",
            "description": "The pair maps to the dot command.",
            "trySnippet": "Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook! Ook? Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook! Ook! Ook? Ook! Ook. Ook? Ook! Ook. Ook. Ook. Ook! Ook.",
            "displaySnippet": "prints HI"
          }
        ],
        "examples": [
          {
            "id": "ook-hi",
            "title": "Print HI",
            "description": "The standard Brainfuck HI program, reskinned in Ook words.",
            "code": "Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook! Ook? Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook! Ook! Ook? Ook! Ook. Ook? Ook! Ook. Ook. Ook. Ook! Ook."
          },
          {
            "id": "ook-add",
            "title": "Add 2 + 3",
            "description": "The loop moves one cell into another.",
            "code": "Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook! Ook? Ook! Ook! Ook. Ook? Ook. Ook. Ook? Ook. Ook? Ook!"
          },
          {
            "id": "ook-countdown",
            "title": "Countdown Loop",
            "description": "Nested loops print 54321.",
            "code": "Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook! Ook? Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook! Ook! Ook? Ook! Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook? Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook. Ook! Ook? Ook. Ook? Ook! Ook. Ook! Ook! Ook? Ook. Ook! Ook! Ook? Ook!"
          }
        ]
      },
      {
        "id": "pikalang",
        "name": "Pikalang",
        "badge": "Reskin",
        "summary": "Pikalang is Brainfuck with Pikachu sounds. Each whitespace-separated word maps to one command.",
        "dsaTakeaway": "The language is a token table over the same tape machine.",
        "cheatSheet": [
          {
            "command": "pipi",
            "label": "Move right",
            "description": "Pikachu says pipi.",
            "trySnippet": "pi pi pipi pi pichu",
            "displaySnippet": "pipi"
          },
          {
            "command": "pika",
            "label": "Open loop",
            "description": "The matching close is chu.",
            "trySnippet": "pi pi pi pi pi pika pipi pi pi pi pi pi pichu ka chu",
            "displaySnippet": "pika ... chu"
          },
          {
            "command": "pikachu",
            "label": "Print",
            "description": "Output the current cell.",
            "trySnippet": "pi pi pi pi pi pi pi pi pika pipi pi pi pi pi pi pi pi pi pi pichu ka chu pipi pikachu pi pikachu",
            "displaySnippet": "prints HI"
          }
        ],
        "examples": [
          {
            "id": "pika-hi",
            "title": "Print HI",
            "description": "Brainfuck HI in Pikachu sounds.",
            "code": "pi pi pi pi pi pi pi pi pika pipi pi pi pi pi pi pi pi pi pi pichu ka chu pipi pikachu pi pikachu"
          },
          {
            "id": "pika-add",
            "title": "Add 2 + 3",
            "description": "The same transfer loop, tokenized as Pikalang.",
            "code": "pi pi pipi pi pi pi pichu pika ka pipi pi pichu chu"
          },
          {
            "id": "pika-countdown",
            "title": "Countdown Loop",
            "description": "Nested loops print 54321.",
            "code": "pi pi pi pi pi pi pi pi pi pi pika pipi pi pi pi pi pi pichu ka chu pipi pi pi pi pichu pi pi pi pi pi pika pipi pikachu ka pichu ka chu"
          }
        ]
      },
      {
        "id": "spoon",
        "name": "Spoon",
        "badge": "Huffman",
        "summary": "Spoon encodes Brainfuck commands as Huffman-coded binary sequences. The longest prefix wins.",
        "dsaTakeaway": "Prefix codes are unambiguous: no code is a prefix of another, so decoding is a tree walk.",
        "cheatSheet": [
          {
            "command": "1",
            "label": "Increment",
            "description": "The shortest code.",
            "trySnippet": "1 1 1",
            "displaySnippet": "1"
          },
          {
            "command": "010",
            "label": "Move right",
            "description": "Binary code for the pointer move.",
            "trySnippet": "1 1 010 1 011",
            "displaySnippet": "010"
          },
          {
            "command": "00100",
            "label": "Open loop",
            "description": "The matching close is 0011.",
            "trySnippet": "1 1 1 1 1 00100 010 1 1 1 1 1 011 000 0011",
            "displaySnippet": "00100 ... 0011"
          },
          {
            "command": "001010",
            "label": "Print",
            "description": "Output the current cell.",
            "trySnippet": "1 1 1 1 1 1 1 1 00100 010 1 1 1 1 1 1 1 1 1 011 000 0011 010 001010 1 001010",
            "displaySnippet": "prints HI"
          }
        ],
        "examples": [
          {
            "id": "spoon-hi",
            "title": "Print HI",
            "description": "The Brainfuck HI program encoded as Spoon.",
            "code": "1 1 1 1 1 1 1 1 00100 010 1 1 1 1 1 1 1 1 1 011 000 0011 010 001010 1 001010"
          },
          {
            "id": "spoon-add",
            "title": "Add 2 + 3",
            "description": "A transfer loop in prefix codes.",
            "code": "1 1 010 1 1 1 011 00100 000 010 1 011 0011"
          },
          {
            "id": "spoon-countdown",
            "title": "Countdown Loop",
            "description": "Nested loops print 54321.",
            "code": "1 1 1 1 1 1 1 1 1 1 00100 010 1 1 1 1 1 011 000 0011 010 1 1 1 011 1 1 1 1 1 00100 010 001010 000 011 000 0011"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "befunge",
    "name": "Funge",
    "category": "esoteric",
    "difficulty": "intermediate",
    "featuredRank": 7,
    "dsaConceptTag": "2D Grids & Instruction Pointers",
    "summary": "Befunge code is a two-dimensional grid. The instruction pointer moves through it, and direction commands decide where it goes next.",
    "dsaTakeaway": "The playfield is a 2D array, and the instruction pointer is a pair of coordinates plus a direction. Befunge also has a stack, so it combines array indexing with LIFO data.",
    "cheatSheet": [
      {
        "command": "> < ^ v",
        "label": "Directions",
        "description": "Change which way the instruction pointer travels.",
        "trySnippet": "v\n>1.@"
      },
      {
        "command": "\"...\"",
        "label": "String mode",
        "description": "Push each character code until the next quote.",
        "trySnippet": "\"A\",@"
      },
      {
        "command": "0-9",
        "label": "Push a digit",
        "description": "Push a single-digit number onto the stack.",
        "trySnippet": "123"
      },
      {
        "command": "+ - * / %",
        "label": "Arithmetic",
        "description": "Pop two values, apply the operation, and push the result.",
        "trySnippet": "23+.@"
      },
      {
        "command": ": \\ $",
        "label": "Stack words",
        "description": "Duplicate, swap, or discard the top stack items.",
        "trySnippet": "7:*.@"
      },
      {
        "command": "_ |",
        "label": "Conditional direction",
        "description": "Pop a value and choose a direction based on whether it is zero.",
        "trySnippet": "0_@"
      },
      {
        "command": "# @",
        "label": "Bridge and halt",
        "description": "Skip the next cell, or stop the program.",
        "trySnippet": "1#2.@"
      },
      {
        "command": "g p",
        "label": "Read and write the grid",
        "description": "Get or put a character by x and y coordinates.",
        "trySnippet": "\"A\"00p00g,@"
      },
      {
        "command": "~ ,",
        "label": "Input and output",
        "description": "Read a character, or print one from the stack.",
        "trySnippet": "~,@"
      }
    ],
    "concepts": [
      {
        "id": "wrapping",
        "title": "The playfield wraps",
        "body": "Moving past an edge wraps to the other side. A program can travel right forever and keep revisiting the same row, which is why direction and coordinates matter as much as the characters themselves."
      }
    ],
    "examples": [
      {
        "id": "hello-world",
        "title": "Hello World!",
        "description": "The string is pushed in reverse, then the >:#,_@ loop prints it one character at a time.",
        "code": "\"!dlroW olleH\">:#,_@"
      },
      {
        "id": "math",
        "title": "Stack Math",
        "description": "Push 2 and 3, add them, print the integer, then halt.",
        "code": "23+.@"
      },
      {
        "id": "turn-down",
        "title": "Turn Down",
        "description": "The first cell turns the pointer down. The next row turns it right, then prints 1.",
        "code": "v\n>1.@"
      },
      {
        "id": "square",
        "title": "Square a Number",
        "description": "Push 7, duplicate it, multiply the pair, and print 49.",
        "code": "7:*.@"
      }
    ],
    "acceptsInput": true,
    "inputHint": "The tilde command reads one character, and ampersand reads an integer.",
    "subCartridges": [
      {
        "id": "befunge93",
        "name": "Befunge-93",
        "badge": "Classic",
        "summary": "The original 80 by 25 2D playfield with eight stack and direction commands.",
        "dsaTakeaway": "The playfield is a 2D array, and the instruction pointer is a pair of coordinates plus a direction. Befunge also has a stack, so it combines array indexing with LIFO data.",
        "cheatSheet": [
          {
            "command": "> < ^ v",
            "label": "Directions",
            "description": "Change which way the instruction pointer travels.",
            "trySnippet": "v\n>1.@"
          },
          {
            "command": "\"...\"",
            "label": "String mode",
            "description": "Push each character code until the next quote.",
            "trySnippet": "\"A\",@"
          },
          {
            "command": "0-9",
            "label": "Push a digit",
            "description": "Push a single-digit number onto the stack.",
            "trySnippet": "123"
          },
          {
            "command": "+ - * / %",
            "label": "Arithmetic",
            "description": "Pop two values, apply the operation, and push the result.",
            "trySnippet": "23+.@"
          },
          {
            "command": ": \\ $",
            "label": "Stack words",
            "description": "Duplicate, swap, or discard the top stack items.",
            "trySnippet": "7:*.@"
          },
          {
            "command": "_ |",
            "label": "Conditional direction",
            "description": "Pop a value and choose a direction based on whether it is zero.",
            "trySnippet": "0_@"
          },
          {
            "command": "# @",
            "label": "Bridge and halt",
            "description": "Skip the next cell, or stop the program.",
            "trySnippet": "1#2.@"
          },
          {
            "command": "g p",
            "label": "Read and write the grid",
            "description": "Get or put a character by x and y coordinates.",
            "trySnippet": "\"A\"00p00g,@"
          },
          {
            "command": "~ ,",
            "label": "Input and output",
            "description": "Read a character, or print one from the stack.",
            "trySnippet": "~,@"
          }
        ],
        "examples": [
          {
            "id": "hello-world",
            "title": "Hello World!",
            "description": "The string is pushed in reverse, then the >:#,_@ loop prints it one character at a time.",
            "code": "\"!dlroW olleH\">:#,_@"
          },
          {
            "id": "math",
            "title": "Stack Math",
            "description": "Push 2 and 3, add them, print the integer, then halt.",
            "code": "23+.@"
          },
          {
            "id": "turn-down",
            "title": "Turn Down",
            "description": "The first cell turns the pointer down. The next row turns it right, then prints 1.",
            "code": "v\n>1.@"
          },
          {
            "id": "square",
            "title": "Square a Number",
            "description": "Push 7, duplicate it, multiply the pair, and print 49.",
            "code": "7:*.@"
          }
        ]
      },
      {
        "id": "befunge98",
        "name": "Befunge-98 (Core)",
        "badge": "Extended",
        "summary": "Adds q to quit, j to jump, semicolon comments, and quote character pushes on top of the 93 core.",
        "dsaTakeaway": "Small instruction-set extensions change how the instruction pointer can move through the grid.",
        "cheatSheet": [
          {
            "command": "q",
            "label": "Quit",
            "description": "Halt without needing an @.",
            "trySnippet": "23+.q",
            "displaySnippet": "23+.q prints 5"
          },
          {
            "command": "j",
            "label": "Jump",
            "description": "Pop n and skip n cells in the current direction.",
            "trySnippet": "2j9.5.@",
            "displaySnippet": "2j9.5.@ prints 5"
          },
          {
            "command": ";",
            "label": "Comment",
            "description": "Skip until the next semicolon.",
            "trySnippet": "1;ignored;.@",
            "displaySnippet": "1;ignored;.@ prints 1"
          },
          {
            "command": "'",
            "label": "Character push",
            "description": "Push the next cell as an ASCII code and skip it.",
            "trySnippet": "'A,@",
            "displaySnippet": "'A,@ prints A"
          }
        ],
        "examples": [
          {
            "id": "quit",
            "title": "Quit with q",
            "description": "Print 5, then q halts the program.",
            "code": "23+.q"
          },
          {
            "id": "jump",
            "title": "Jump Over Cells",
            "description": "j skips the 9 and the print, landing on 5.",
            "code": "2j9.5.@"
          },
          {
            "id": "comment",
            "title": "Semicolon Comment",
            "description": "The text between semicolons is skipped.",
            "code": "1;ignored;.@"
          },
          {
            "id": "quote",
            "title": "Quote Character Push",
            "description": "Push A's ASCII code, print it, then halt.",
            "code": "'A,@"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "deadfish",
    "name": "Deadfish",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "Accumulators & State Machines",
    "summary": "Deadfish has one accumulator. The classic dialect has four commands, and the extended dialect adds character output, reset, and halt.",
    "dsaTakeaway": "A single mutable value plus a command table is enough to make a machine. Parsers, counters, and reducers all use that same shape.",
    "cheatSheet": [
      {
        "command": "i",
        "label": "Increment",
        "description": "Add one to the accumulator.",
        "trySnippet": "iiiiio"
      },
      {
        "command": "d",
        "label": "Decrement",
        "description": "Subtract one from the accumulator.",
        "trySnippet": "iiiidddo"
      },
      {
        "command": "s",
        "label": "Square",
        "description": "Multiply the accumulator by itself.",
        "trySnippet": "iiiiso"
      },
      {
        "command": "o",
        "label": "Output",
        "description": "Print the accumulator as a decimal number and a newline.",
        "trySnippet": "iiio"
      },
      {
        "command": "reset",
        "label": "Wrap rule",
        "description": "After any command, -1 or 256 becomes 0.",
        "trySnippet": "iiiisso"
      }
    ],
    "concepts": [
      {
        "id": "reset-window",
        "title": "The reset window",
        "body": "Deadfish does not use a fixed byte size. After each command, exactly -1 or 256 becomes 0. Other values, including values larger than 256, stay as they are until a later command lands on one of those two numbers."
      }
    ],
    "examples": [
      {
        "id": "count-to-five",
        "title": "Count to Five",
        "description": "Increment five times, then print the accumulator.",
        "code": "iiiiio"
      },
      {
        "id": "square-twice",
        "title": "Square Twice",
        "description": "Start at 3, square it to 9, square again to 81, then print.",
        "code": "iiisso"
      },
      {
        "id": "wrap-at-256",
        "title": "Wrap at 256",
        "description": "4 squared is 16, and 16 squared is 256. The wrap rule sends it back to 0.",
        "code": "iiiisso"
      },
      {
        "id": "negative-reset",
        "title": "Negative Reset",
        "description": "Decrementing zero gives -1, which resets to 0 before it is printed.",
        "code": "do"
      }
    ],
    "subCartridges": [
      {
        "id": "classic",
        "name": "Deadfish (Classic)",
        "badge": "Classic",
        "summary": "The original four-command accumulator: i, d, s, and o.",
        "dsaTakeaway": "One mutable value plus a command table is enough to make a machine.",
        "cheatSheet": [
          {
            "command": "i",
            "label": "Increment",
            "description": "Add one to the accumulator.",
            "trySnippet": "iiiiio"
          },
          {
            "command": "d",
            "label": "Decrement",
            "description": "Subtract one from the accumulator.",
            "trySnippet": "iiiidddo"
          },
          {
            "command": "s",
            "label": "Square",
            "description": "Multiply the accumulator by itself.",
            "trySnippet": "iiiiso"
          },
          {
            "command": "o",
            "label": "Output",
            "description": "Print the accumulator as a decimal number and a newline.",
            "trySnippet": "iiio"
          },
          {
            "command": "reset",
            "label": "Wrap rule",
            "description": "After any command, -1 or 256 becomes 0.",
            "trySnippet": "iiiisso"
          }
        ],
        "examples": [
          {
            "id": "count-to-five",
            "title": "Count to Five",
            "description": "Increment five times, then print the accumulator.",
            "code": "iiiiio"
          },
          {
            "id": "square-twice",
            "title": "Square Twice",
            "description": "Start at 3, square it to 9, square again to 81, then print.",
            "code": "iiisso"
          },
          {
            "id": "wrap-at-256",
            "title": "Wrap at 256",
            "description": "4 squared is 16, and 16 squared is 256. The wrap rule sends it back to 0.",
            "code": "iiiisso"
          },
          {
            "id": "negative-reset",
            "title": "Negative Reset",
            "description": "Decrementing zero gives -1, which resets to 0 before it is printed.",
            "code": "do"
          }
        ]
      },
      {
        "id": "extended",
        "name": "Deadfish~ (Extended)",
        "badge": "Extended",
        "summary": "Adds c to print a character, r to reset, and h to halt. The -1 and 256 wrap rule still applies.",
        "dsaTakeaway": "Extending a command set changes the state machine without changing its accumulator shape.",
        "cheatSheet": [
          {
            "command": "i",
            "label": "Increment",
            "description": "Add one.",
            "trySnippet": "iiiiio"
          },
          {
            "command": "d",
            "label": "Decrement",
            "description": "Subtract one.",
            "trySnippet": "iiidddo"
          },
          {
            "command": "s",
            "label": "Square",
            "description": "Multiply by itself.",
            "trySnippet": "iiiiso"
          },
          {
            "command": "o",
            "label": "Print number",
            "description": "Print the accumulator and a newline.",
            "trySnippet": "iiio"
          },
          {
            "command": "c",
            "label": "Print character",
            "description": "Print the accumulator as an ASCII character.",
            "trySnippet": "iiiiiiiisich",
            "displaySnippet": "8 i, s, i, c, h prints A"
          },
          {
            "command": "r",
            "label": "Reset",
            "description": "Set the accumulator to 0.",
            "trySnippet": "iiiiiriiiiio"
          },
          {
            "command": "h",
            "label": "Halt",
            "description": "Stop the machine.",
            "trySnippet": "iiih"
          }
        ],
        "examples": [
          {
            "id": "print-a",
            "title": "Print A with c",
            "description": "Reach 65 and print it as a character.",
            "code": "iiiiiiiisich"
          },
          {
            "id": "square-output",
            "title": "Square and Print",
            "description": "3 squared twice is 81.",
            "code": "iiisso"
          },
          {
            "id": "reset-command",
            "title": "Reset Command",
            "description": "Build 5, reset to 0, build 5 again, then print.",
            "code": "iiiiiriiiiio"
          },
          {
            "id": "halt-early",
            "title": "Halt Early",
            "description": "h stops before the rest of the line runs.",
            "code": "iiihiiiiio"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "whitespace",
    "name": "Whitespace",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Invisible Lexing + Stack & Heap",
    "summary": "Whitespace uses only spaces, tabs, and line feeds as code. Everything else is a comment, so the program is invisible until you visualize the whitespace.",
    "dsaTakeaway": "The lexer throws away most of the input and keeps three token types. The runtime then uses a stack for values and a heap for addressable storage, the same pair many interpreters and virtual machines provide.",
    "cheatSheet": [
      {
        "command": "[SPC][SPC]",
        "label": "Push a number",
        "description": "Push a signed binary number. Space is positive, tab is negative.",
        "trySnippet": "   \t\t\t\n\t\n \t",
        "displaySnippet": "[SPC][SPC][SPC][TAB][TAB][TAB][LF]\n[TAB][LF]\n[SPC][TAB]"
      },
      {
        "command": "[SPC][LF][SPC]",
        "label": "Duplicate",
        "description": "Copy the top stack value.",
        "trySnippet": "   \t\t \n \n \t  \n\t\n \t",
        "displaySnippet": "[SPC][SPC][SPC][TAB][TAB][SPC][LF]\n[SPC][LF]\n[SPC][TAB][SPC][SPC][LF]\n[TAB][LF]\n[SPC][TAB]"
      },
      {
        "command": "[TAB][SPC][SPC][SPC]",
        "label": "Add",
        "description": "Pop two numbers and push their sum.",
        "trySnippet": "   \t \t\n   \t\t\n\t   \t\n \t",
        "displaySnippet": "[SPC][SPC][SPC][TAB][SPC][TAB][LF]\n[SPC][SPC][SPC][TAB][TAB][LF]\n[TAB][SPC][SPC][SPC][TAB][LF]\n[SPC][TAB]"
      },
      {
        "command": "[TAB][TAB][SPC]",
        "label": "Heap store",
        "description": "Pop a value and an address, then store the value in the heap.",
        "trySnippet": "   \n   \t \t \t \n\t\t    \n\t\t\t\t\n \t",
        "displaySnippet": "[SPC][SPC][SPC][LF]\n[SPC][SPC][SPC][TAB][SPC][TAB][SPC][TAB][SPC][LF]\n[TAB][TAB][SPC][SPC][SPC][SPC][LF]\n[TAB][TAB][TAB][TAB][LF]\n[SPC][TAB]"
      },
      {
        "command": "[TAB][TAB][TAB]",
        "label": "Heap retrieve",
        "description": "Pop an address and push its heap value, or 0 if unset.",
        "trySnippet": "   \n   \t \t \t \n\t\t    \n\t\t\t\t\n \t",
        "displaySnippet": "[SPC][SPC][SPC][LF]\n[SPC][SPC][SPC][TAB][SPC][TAB][SPC][TAB][SPC][LF]\n[TAB][TAB][SPC][SPC][SPC][SPC][LF]\n[TAB][TAB][TAB][TAB][LF]\n[SPC][TAB]"
      },
      {
        "command": "[LF][SPC][SPC]",
        "label": "Mark a label",
        "description": "Labels are whitespace sequences ended by a line feed.",
        "trySnippet": "   \t \t\n\n   \n \n \t\n \t   \t\n\t  \t \n \n\t \t\n\n \n \n\n  \t\n\n\n\n",
        "displaySnippet": "[SPC][SPC][SPC][TAB][SPC][TAB][LF]\n[LF]\n[SPC][SPC][SPC][LF]\n[SPC][LF]\n[SPC][TAB][LF]\n[SPC][TAB][SPC][SPC][SPC][TAB][LF]\n[TAB][SPC][SPC][TAB][SPC][LF]\n[SPC][LF]\n[TAB][SPC][TAB][LF]\n[LF]\n[SPC][LF]\n[SPC][LF]\n[LF]\n[SPC][SPC][TAB][LF]\n[LF]\n[LF]\n[LF]\n"
      },
      {
        "command": "[LF][TAB][SPC]",
        "label": "Jump if zero",
        "description": "Pop a value and jump when it is zero.",
        "trySnippet": "   \t \t\n\n   \n \n \t\n \t   \t\n\t  \t \n \n\t \t\n\n \n \n\n  \t\n\n\n\n",
        "displaySnippet": "[SPC][SPC][SPC][TAB][SPC][TAB][LF]\n[LF]\n[SPC][SPC][SPC][LF]\n[SPC][LF]\n[SPC][TAB][LF]\n[SPC][TAB][SPC][SPC][SPC][TAB][LF]\n[TAB][SPC][SPC][TAB][SPC][LF]\n[SPC][LF]\n[TAB][SPC][TAB][LF]\n[LF]\n[SPC][LF]\n[SPC][LF]\n[LF]\n[SPC][SPC][TAB][LF]\n[LF]\n[LF]\n[LF]\n"
      },
      {
        "command": "[TAB][LF][SPC][S]",
        "label": "Print character",
        "description": "Pop a character code and print it.",
        "trySnippet": "   \t     \t\n\t\n  ",
        "displaySnippet": "[SPC][SPC][SPC][TAB][SPC][SPC][SPC][SPC][SPC][TAB][LF]\n[TAB][LF]\n[SPC][SPC]"
      }
    ],
    "examples": [
      {
        "id": "push-print",
        "title": "Push & Print Number",
        "description": "Push 65 onto the stack and print it as a decimal number.",
        "code": "   \t     \t\n\t\n \t"
      },
      {
        "id": "heap-store",
        "title": "Heap Store & Retrieve",
        "description": "Store 42 at heap address 0, read it back, and print it.",
        "code": "   \n   \t \t \t \n\t\t    \n\t\t\t\t\n \t"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Print the characters with codes 72 and 73.",
        "code": "   \t  \t   \n\t\n     \t  \t  \t\n\t\n  "
      },
      {
        "id": "countdown",
        "title": "Countdown Loop",
        "description": "Print 5 down to 1 using a label, a conditional jump, and an unconditional jump.",
        "code": "   \t \t\n\n   \n \n \t\n \t   \t\n\t  \t \n \n\t \t\n\n \n \n\n  \t\n\n\n\n"
      }
    ],
    "acceptsInput": true,
    "inputLabel": "Input",
    "inputPlaceholder": "Text for read instructions",
    "inputHint": "The read character and read number instructions consume this buffer.",
    "hasCustomEditor": false
  },
  {
    "id": "lolcode",
    "name": "LOLCODE",
    "category": "esoteric",
    "difficulty": "intermediate",
    "featuredRank": 10,
    "dsaConceptTag": "Dynamic Variables & Branching",
    "summary": "LOLCODE is a playful language with dynamic variables, prefix expressions, and block-based branching. Values are created when you declare them and can change type as the program runs.",
    "dsaTakeaway": "A variable is a named slot in a map, and a branch is a jump chosen by the latest condition. The interpreter keeps IT as an implicit result register, the same way many stack and expression machines do.",
    "cheatSheet": [
      {
        "command": "I HAS A x ITZ 5",
        "label": "Declare a variable",
        "description": "Create a named slot with an optional starting value.",
        "trySnippet": "HAI 1.2\nI HAS A x ITZ 5\nVISIBLE x\nKTHXBYE"
      },
      {
        "command": "x R expr",
        "label": "Assign",
        "description": "Replace the value in an existing variable.",
        "trySnippet": "HAI 1.2\nI HAS A x ITZ 1\nx R SUM OF x AN 2\nVISIBLE x\nKTHXBYE"
      },
      {
        "command": "SUM OF / DIFF OF / PRODUKT OF",
        "label": "Prefix arithmetic",
        "description": "Operators come first, then two operands separated by AN.",
        "trySnippet": "HAI 1.2\nVISIBLE SUM OF 2 AN 3\nVISIBLE DIFF OF 9 AN 4\nVISIBLE PRODUKT OF 6 AN 7\nKTHXBYE"
      },
      {
        "command": "MOD OF",
        "label": "Remainder",
        "description": "The remainder after division, useful for FizzBuzz.",
        "trySnippet": "HAI 1.2\nVISIBLE MOD OF 17 AN 5\nKTHXBYE"
      },
      {
        "command": "BOTH SAEM",
        "label": "Compare",
        "description": "Return WIN when two values are equal and LOSE otherwise.",
        "trySnippet": "HAI 1.2\nBOTH SAEM 3 AN 3\nO RLY?\n  YA RLY\n    VISIBLE \"same\"\n  NO WAI\n    VISIBLE \"different\"\nOIC\nKTHXBYE"
      },
      {
        "command": "O RLY?",
        "label": "Branch on IT",
        "description": "YA RLY runs when IT is true. NO WAI runs otherwise.",
        "trySnippet": "HAI 1.2\nBOTH SAEM 1 AN 2\nO RLY?\n  YA RLY\n    VISIBLE \"true\"\n  NO WAI\n    VISIBLE \"false\"\nOIC\nKTHXBYE"
      },
      {
        "command": "IM IN YR ...",
        "label": "Loop",
        "description": "UPPIN or NERFIN a variable, with TIL or WILE as the condition.",
        "trySnippet": "HAI 1.2\nI HAS A i ITZ 1\nIM IN YR count UPPIN YR i TIL BOTH SAEM i AN 4\n  VISIBLE i\nIM OUTTA YR count\nKTHXBYE"
      },
      {
        "command": "VISIBLE",
        "label": "Print",
        "description": "Write an expression to the terminal with a newline.",
        "trySnippet": "HAI 1.2\nVISIBLE \"hello\"\nKTHXBYE"
      }
    ],
    "examples": [
      {
        "id": "declare-add-fish",
        "title": "Declare & Add Fish",
        "description": "Declare fish as 3, then replace it with fish + 4.",
        "code": "HAI 1.2\nI HAS A fish ITZ 3\nfish R SUM OF fish AN 4\nVISIBLE fish\nKTHXBYE"
      },
      {
        "id": "cat-mood",
        "title": "Cat Mood Check (O RLY?)",
        "description": "BOTH SAEM puts WIN or LOSE in IT, and O RLY? picks a branch.",
        "code": "HAI 1.2\nI HAS A mood ITZ \"happy\"\nBOTH SAEM mood AN \"happy\"\nO RLY?\n  YA RLY\n    VISIBLE \"purr\"\n  NO WAI\n    VISIBLE \"hiss\"\nOIC\nKTHXBYE"
      },
      {
        "id": "count-loop",
        "title": "Count to 5 Loop",
        "description": "UPPIN adds one to i after each pass. TIL stops when i reaches 6.",
        "code": "HAI 1.2\nI HAS A i ITZ 1\nIM IN YR count UPPIN YR i TIL BOTH SAEM i AN 6\n  VISIBLE i\nIM OUTTA YR count\nKTHXBYE"
      },
      {
        "id": "fizzbuzz-lite",
        "title": "FizzBuzz Lite",
        "description": "Nested O RLY? blocks check 15, then 3, then 5. Everything else prints the number.",
        "code": "HAI 1.2\nI HAS A i ITZ 1\nIM IN YR fb UPPIN YR i TIL BOTH SAEM i AN 16\n  BOTH SAEM 0 AN MOD OF i AN 15\n  O RLY?\n    YA RLY\n      VISIBLE \"FizzBuzz\"\n    NO WAI\n      BOTH SAEM 0 AN MOD OF i AN 3\n      O RLY?\n        YA RLY\n          VISIBLE \"Fizz\"\n        NO WAI\n          BOTH SAEM 0 AN MOD OF i AN 5\n          O RLY?\n            YA RLY\n              VISIBLE \"Buzz\"\n            NO WAI\n              VISIBLE i\n          OIC\n      OIC\n  OIC\nIM OUTTA YR fb\nKTHXBYE"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "bct",
    "name": "Bitwise Cyclic Tag",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "FIFO Queues & Bit Streams",
    "summary": "Bitwise Cyclic Tag has two bit queues: a program that repeats forever and a data queue that it edits. Each tick reads one program bit, drops one data bit, and sometimes appends another program bit to the data.",
    "dsaTakeaway": "A queue is first in, first out. BCT shows how a tiny rule on the front of a queue can produce complex behavior, and why a cyclic pointer is enough to keep the rules going.",
    "cheatSheet": [
      {
        "command": "0",
        "label": "Drop front bit",
        "description": "Remove the front bit of the data queue.",
        "trySnippet": "0",
        "tryInput": "11"
      },
      {
        "command": "1",
        "label": "Tag the queue",
        "description": "Keep the front bit. If it is 1, append the next program bit to the back.",
        "trySnippet": "10",
        "tryInput": "1"
      },
      {
        "command": "program ring",
        "label": "Cyclic pointer",
        "description": "After each tick the pointer moves one bit and wraps at the end.",
        "trySnippet": "01",
        "tryInput": "101"
      },
      {
        "command": "data queue",
        "label": "FIFO pipe",
        "description": "Bits leave at the front and enter at the back.",
        "trySnippet": "0",
        "tryInput": "101"
      },
      {
        "command": "halt",
        "label": "Empty queue",
        "description": "The machine stops as soon as the data queue has no bits left.",
        "trySnippet": "000",
        "tryInput": "111"
      }
    ],
    "examples": [
      {
        "id": "drain-queue",
        "title": "Drain Queue",
        "description": "A program of zeros simply removes one data bit per tick.",
        "code": "000",
        "input": "1110"
      },
      {
        "id": "bit-growth-loop",
        "title": "Bit Growth Loop",
        "description": "Each 1 command appends another 1 while keeping the front bit, so the queue grows and never empties on its own.",
        "code": "11",
        "input": "1"
      },
      {
        "id": "oscillating-tag",
        "title": "Oscillating Tag",
        "description": "The queue length rises and falls as the pointer alternates between a 1 and a 0 command.",
        "code": "10",
        "input": "1111"
      },
      {
        "id": "self-terminating-stream",
        "title": "Self-Terminating Stream",
        "description": "A mixed program eventually drains the queue and halts.",
        "code": "0101",
        "input": "10101"
      }
    ],
    "acceptsInput": true,
    "inputLabel": "Data queue",
    "inputPlaceholder": "1011",
    "inputHint": "Initial data bits. Use only 0 and 1.",
    "defaultInputOpen": true,
    "hasCustomEditor": false
  },
  {
    "id": "piet",
    "name": "Piet",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "2D Color Regions & Stack",
    "summary": "Piet is a 2D language painted as pixel art. The instruction pointer moves between color blocks, and the hue and lightness change between blocks chooses the next opcode.",
    "dsaTakeaway": "The grid is a 2D array of color regions, and the program counter is a direction plus a chooser. The stack handles the data, so the same picture can encode control flow and carry values.",
    "cheatSheet": [
      {
        "command": "ΔHue, ΔLightness",
        "label": "Opcode math",
        "description": "opcode = ΔHue × 3 + ΔLightness, using modulo 6 and modulo 3.",
        "trySnippet": "{\"width\":10,\"height\":10,\"pixels\":[0,0,0,0,0,1,17,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: push 5, then out(number)"
      },
      {
        "command": "push",
        "label": "Push the codel size",
        "description": "Opcode 1 pushes the size of the block you just left.",
        "trySnippet": "{\"width\":10,\"height\":10,\"pixels\":[0,0,0,0,0,1,17,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: a 5-pixel block followed by push"
      },
      {
        "command": "white",
        "label": "Slide through",
        "description": "White cells do not execute. The pointer slides through them in the current direction.",
        "trySnippet": "{\"width\":24,\"height\":10,\"pixels\":[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,2,4,16,12,13,16,12,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: print HI using white-free blocks"
      },
      {
        "command": "black",
        "label": "Wall",
        "description": "Black blocks stop the pointer. The codel chooser toggles and the direction rotates.",
        "trySnippet": "{\"width\":10,\"height\":10,\"pixels\":[0,1,19,19,19,19,19,19,19,19,1,2,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: a 2x2 loop that bounces between corners"
      },
      {
        "command": "DP / CC",
        "label": "Direction pointer and codel chooser",
        "description": "DP picks an edge direction. CC picks which edge cell on that side to leave from.",
        "trySnippet": "{\"width\":10,\"height\":10,\"pixels\":[0,1,19,19,19,19,19,19,19,19,1,2,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: watch DP and CC change at each corner"
      },
      {
        "command": "out(char)",
        "label": "Print a character",
        "description": "Opcode 17 pops a number and prints it as a character.",
        "trySnippet": "{\"width\":24,\"height\":10,\"pixels\":[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,2,4,16,12,13,16,12,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}",
        "displaySnippet": "canvas: prints HI"
      }
    ],
    "examples": [
      {
        "id": "push-print",
        "title": "Push & Print Number",
        "description": "A 5-pixel block pushes 5, then the next transition runs out(number).",
        "code": "{\"width\":10,\"height\":10,\"pixels\":[0,0,0,0,0,1,17,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}"
      },
      {
        "id": "simple-addition",
        "title": "Simple Addition (2 + 3)",
        "description": "Two pushes leave 2 and 3 on the stack, then add and out(number).",
        "code": "{\"width\":10,\"height\":10,\"pixels\":[0,0,1,1,1,2,5,0,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Build 72, print H, then build 73 and print I.",
        "code": "{\"width\":24,\"height\":10,\"pixels\":[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,2,4,16,12,13,16,12,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}"
      },
      {
        "id": "corner-bounce",
        "title": "Corner Bounce Loop",
        "description": "A 2x2 ring of color blocks makes the pointer turn corners forever. The trace stops at the step limit.",
        "code": "{\"width\":10,\"height\":10,\"pixels\":[0,1,19,19,19,19,19,19,19,19,1,2,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19]}"
      }
    ],
    "hasCustomEditor": true
  },
  {
    "id": "chef",
    "name": "Chef",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Multi-Stack Manipulation",
    "summary": "Chef is a language shaped like a recipe. Ingredients become values, mixing bowls are stacks, and the method manipulates them before the dishes are baked into output.",
    "dsaTakeaway": "Each bowl is a LIFO stack and each ingredient is a named constant. The method is a program counter over stack operations, and baking is the final reduction from stacks to output.",
    "cheatSheet": [
      {
        "command": "Put <ing> into bowl",
        "label": "Push an ingredient",
        "description": "Push the ingredient value onto a numbered mixing bowl.",
        "trySnippet": "Addition Cake.\n\nIngredients.\n2 ml sugar\n3 ml butter\n\nMethod.\nPut sugar into mixing bowl.\nAdd butter.\nPour contents of the mixing bowl into the baking dish.\nServes 2.",
        "displaySnippet": "recipe: put sugar, then butter"
      },
      {
        "command": "Add / Remove / Combine / Divide",
        "label": "Bowl arithmetic",
        "description": "Change the top item of mixing bowl 1 using an ingredient value.",
        "trySnippet": "Addition Cake.\n\nIngredients.\n2 ml sugar\n3 ml butter\n\nMethod.\nPut sugar into mixing bowl.\nAdd butter.\nPour contents of the mixing bowl into the baking dish.\nServes 2.",
        "displaySnippet": "recipe: put 2, add 3"
      },
      {
        "command": "Stir bowl for N minutes",
        "label": "Roll the stack",
        "description": "Rotate the top N items of the bowl once.",
        "trySnippet": "Stack Stirring Demo.\n\nIngredients.\n1 ml a\n2 ml b\n3 ml c\n\nMethod.\nPut a into mixing bowl.\nPut b into mixing bowl.\nPut c into mixing bowl.\nStir mixing bowl for 3 minutes.\nPour contents of the mixing bowl into the baking dish.\nServes 3.",
        "displaySnippet": "recipe: put 1, 2, 3 then stir"
      },
      {
        "command": "Liquefy contents",
        "label": "Switch to numeric output",
        "description": "Mark every item in the bowl as liquid so baking prints numbers instead of characters.",
        "trySnippet": "Liquid Lunch.\n\nIngredients.\n65 g letter\n\nMethod.\nPut letter into mixing bowl.\nLiquefy contents of the mixing bowl.\nPour contents of the mixing bowl into the baking dish.\nServes 1.",
        "displaySnippet": "recipe: print 65 as a number instead of A"
      },
      {
        "command": "Pour into baking dish",
        "label": "Move the stack",
        "description": "Append the bowl contents to a baking dish and empty the bowl.",
        "trySnippet": "Addition Cake.\n\nIngredients.\n2 ml sugar\n3 ml butter\n\nMethod.\nPut sugar into mixing bowl.\nAdd butter.\nPour contents of the mixing bowl into the baking dish.\nServes 2.",
        "displaySnippet": "recipe: pour bowl 1 into dish 1"
      },
      {
        "command": "Serves N",
        "label": "Set servings",
        "description": "Record how many portions the recipe serves.",
        "trySnippet": "Addition Cake.\n\nIngredients.\n2 ml sugar\n3 ml butter\n\nMethod.\nPut sugar into mixing bowl.\nAdd butter.\nPour contents of the mixing bowl into the baking dish.\nServes 2.",
        "displaySnippet": "recipe: serves 2"
      }
    ],
    "examples": [
      {
        "id": "hello-souffle",
        "title": "Hello World Soufflé",
        "description": "Each character code is an ingredient. They go into one bowl, pour into a dish, and bake as text.",
        "code": "Hello World Soufflé.\n\nIngredients.\n72 g h\n101 g e\n108 g l1\n108 g l2\n111 g o1\n32 g sp\n87 g w\n111 g o2\n114 g r\n108 g l3\n100 g d\n33 g excl\n\nMethod.\nPut h into 1st mixing bowl.\nPut e into 1st mixing bowl.\nPut l1 into 1st mixing bowl.\nPut l2 into 1st mixing bowl.\nPut o1 into 1st mixing bowl.\nPut sp into 1st mixing bowl.\nPut w into 1st mixing bowl.\nPut o2 into 1st mixing bowl.\nPut r into 1st mixing bowl.\nPut l3 into 1st mixing bowl.\nPut d into 1st mixing bowl.\nPut excl into 1st mixing bowl.\nPour contents of the 1st mixing bowl into the 1st baking dish.\nServes 12."
      },
      {
        "id": "fibonacci-caramel",
        "title": "Fibonacci Caramel",
        "description": "Two consecutive Fibonacci numbers, 8 and 13, are added to make the next one, 21.",
        "code": "Fibonacci Caramel.\n\nIngredients.\n8 ml prev\n13 ml next\n\nMethod.\nPut prev into mixing bowl.\nAdd next.\nPour contents of the mixing bowl into the baking dish.\nServes 1."
      },
      {
        "id": "addition-cake",
        "title": "Addition Cake",
        "description": "Put 2 in the bowl, add 3, pour, and bake as a number.",
        "code": "Addition Cake.\n\nIngredients.\n2 ml sugar\n3 ml butter\n\nMethod.\nPut sugar into mixing bowl.\nAdd butter.\nPour contents of the mixing bowl into the baking dish.\nServes 2."
      },
      {
        "id": "stirring-demo",
        "title": "Stack Stirring Demo",
        "description": "The bowl holds 1, 2, 3. Stirring the top three items rotates the stack before it is poured.",
        "code": "Stack Stirring Demo.\n\nIngredients.\n1 ml a\n2 ml b\n3 ml c\n\nMethod.\nPut a into mixing bowl.\nPut b into mixing bowl.\nPut c into mixing bowl.\nStir mixing bowl for 3 minutes.\nPour contents of the mixing bowl into the baking dish.\nServes 3."
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "fractran",
    "name": "Fractran",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Prime-Exponent Registers",
    "summary": "Fractran is a whole program made of fractions. Starting from an integer N, it repeatedly multiplies by the first fraction that keeps the result an integer, and stops when none can.",
    "dsaTakeaway": "By encoding state as prime exponents, each fraction becomes a set of register increments and decrements. It is a tiny rewriting machine that can simulate computation.",
    "cheatSheet": [
      {
        "command": "N = 72",
        "label": "Starting integer",
        "description": "Set the initial value before the fraction list.",
        "trySnippet": "N = 72\n3/2",
        "displaySnippet": "start N at 72"
      },
      {
        "command": "3/2",
        "label": "A fraction rule",
        "description": "Multiply N by the fraction, but only when the result stays an integer.",
        "trySnippet": "N = 72\n3/2",
        "displaySnippet": "move one factor of 2 into a factor of 3"
      },
      {
        "command": "first match",
        "label": "Rule order",
        "description": "The first applicable fraction runs. Later fractions wait.",
        "trySnippet": "N = 2\n3/2, 5/3, 7/5",
        "displaySnippet": "2 becomes 3, then 5, then 7"
      },
      {
        "command": "prime registers",
        "label": "Read the exponents",
        "description": "Each prime exponent is an independent counter.",
        "trySnippet": "N = 72\n3/2",
        "displaySnippet": "watch 2^3 × 3^2 become 3^5"
      },
      {
        "command": "halt",
        "label": "Stop when none apply",
        "description": "The program ends when no fraction keeps N an integer.",
        "trySnippet": "N = 64\n1/2",
        "displaySnippet": "halve 64 until N is 1"
      }
    ],
    "examples": [
      {
        "id": "addition",
        "title": "Addition (2^a × 3^b → 3^(a+b))",
        "description": "72 is 2^3 × 3^2. Applying 3/2 three times turns every 2 into a 3, ending at 3^5 = 243.",
        "code": "N = 72\n3/2"
      },
      {
        "id": "multiplication",
        "title": "Multiplication Machine",
        "description": "Each step multiplies N by 3/2 while N is still even. The integer and its exponents grow together.",
        "code": "N = 16\n3/2"
      },
      {
        "id": "prime-generator",
        "title": "Prime Generator Step",
        "description": "N moves 2 → 3 → 5 → 7 because each fraction replaces one prime with the next. It halts at 7.",
        "code": "N = 2\n3/2, 5/3, 7/5"
      },
      {
        "id": "halting-countdown",
        "title": "Halting Countdown",
        "description": "1/2 halves N until it reaches 1. No fraction can divide an odd number, so the program halts.",
        "code": "N = 64\n1/2"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "life",
    "name": "Game of Life",
    "category": "esoteric",
    "difficulty": "beginner",
    "featuredRank": 3,
    "dsaConceptTag": "2D Cellular Automata",
    "summary": "Conway's Game of Life is a grid of cells that live or die together each generation. A cell's next state depends only on how many of its eight neighbours are alive.",
    "dsaTakeaway": "A cellular automaton is a 2D array plus a local rule applied everywhere at once. The same pattern of simultaneous updates appears in image filters, simulations, and dynamic programming grids.",
    "cheatSheet": [
      {
        "command": "O or #",
        "label": "Alive cell",
        "description": "Any of O, o, #, or * counts as alive in ASCII mode.",
        "trySnippet": ".O.\n..O\nOOO"
      },
      {
        "command": ".",
        "label": "Dead cell",
        "description": "A dot or space is dead.",
        "trySnippet": ".....\n..O..\n..O..\n..O..\n....."
      },
      {
        "command": "x = 3, y = 3",
        "label": "RLE header",
        "description": "Paste an RLE pattern with o for alive, b for dead, $ for a new row, and ! to end.",
        "trySnippet": "x = 3, y = 3, rule = B3/S23\nbo$2bo$3o!"
      },
      {
        "command": "B3/S23",
        "label": "The rule",
        "description": "A dead cell is born with 3 neighbours. A live cell survives with 2 or 3.",
        "trySnippet": ".OO\nOO.\n.O."
      },
      {
        "command": "hover",
        "label": "Neighbour inspector",
        "description": "The stage shows a cell, its state, and its eight neighbours.",
        "trySnippet": ".....\n..O..\n..O..\n..O..\n....."
      }
    ],
    "examples": [
      {
        "id": "blinker",
        "title": "Blinker Oscillator",
        "description": "Three cells in a row flip between horizontal and vertical every generation.",
        "code": ".....\n..O..\n..O..\n..O..\n....."
      },
      {
        "id": "glider",
        "title": "Glider Spaceship",
        "description": "A five-cell pattern that recreates itself one cell diagonally away every four generations.",
        "code": ".O.\n..O\nOOO"
      },
      {
        "id": "toad-beacon",
        "title": "Toad & Beacon",
        "description": "Two oscillators with different periods share the same grid.",
        "code": "......\n..OOO.\n.OOO..\n......\n.OO...\n.O....\n....O.\n...OO."
      },
      {
        "id": "r-pentomino",
        "title": "R-Pentomino Chaos",
        "description": "Five cells produce a long, messy explosion before eventually settling.",
        "code": ".OO\nOO.\n.O."
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "shakespeare",
    "name": "Shakespeare",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Named Registers & Conditional Jumps",
    "summary": "Shakespeare is a play-shaped language. Characters are named registers, stage directions move them in and out, and dramatic lines perform arithmetic and I/O.",
    "dsaTakeaway": "A character table plus an on-stage set is a small virtual machine. Comparisons set a flag that later lines use to choose a scene, which is a conditional jump.",
    "cheatSheet": [
      {
        "command": "[Enter Romeo and Juliet]",
        "label": "Move characters on stage",
        "description": "Only characters on stage can act or be addressed.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: A quiet bench.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nOpen your heart!",
        "displaySnippet": "enter two characters before a scene"
      },
      {
        "command": "You are as good as a hero.",
        "label": "Assign a value",
        "description": "Adjectives multiply and nouns supply 1, -1, or a character value.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: A quiet bench.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nOpen your heart!",
        "displaySnippet": "good is x2, hero is 1"
      },
      {
        "command": "You are the sum of ... and ...",
        "label": "Add two operands",
        "description": "An extension for this playground: add a character or noun value to another.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: A quiet bench.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nOpen your heart!",
        "displaySnippet": "sum yourself with Juliet"
      },
      {
        "command": "Speak your mind!",
        "label": "Print a character",
        "description": "Output the active character value as an ASCII character.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: The meeting.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\n\nJuliet:\nYou are as good as a hero.\nYou are as good as yourself.\nYou are as good as yourself.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nSpeak your mind!\nYou are the sum of yourself and a flower.\nSpeak your mind!",
        "displaySnippet": "prints HI"
      },
      {
        "command": "Open your heart!",
        "label": "Print a number",
        "description": "Output the active character value as a decimal number.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: A quiet bench.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nOpen your heart!",
        "displaySnippet": "prints 3"
      },
      {
        "command": "Am I better than you?",
        "label": "Compare characters",
        "description": "Set the comparison flag by comparing the active character with another on stage.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The contest.\nScene I: The courtyard.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nAm I better than you?\nIf so, let us proceed to Scene II.\nYou are as good as a pig.\nOpen your heart!\n\nScene II: The victory.\nYou are as good as a hero.\nOpen your heart!",
        "displaySnippet": "Romeo versus Juliet"
      },
      {
        "command": "If so, let us proceed to Scene II.",
        "label": "Conditional jump",
        "description": "Jump to a scene when the last comparison matches.",
        "trySnippet": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The contest.\nScene I: The courtyard.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nAm I better than you?\nIf so, let us proceed to Scene II.\nYou are as good as a pig.\nOpen your heart!\n\nScene II: The victory.\nYou are as good as a hero.\nOpen your heart!",
        "displaySnippet": "branch on the comparison flag"
      }
    ],
    "examples": [
      {
        "id": "romeo-juliet-addition",
        "title": "Romeo & Juliet Addition",
        "description": "Romeo is 2, Juliet is 1, and their sum prints as 3.",
        "code": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: A quiet bench.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nOpen your heart!"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Doubling builds 64 and 8, their sum makes 72, and one more prints H then I.",
        "code": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The garden.\nScene I: The meeting.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\nYou are as good as yourself.\n\nJuliet:\nYou are as good as a hero.\nYou are as good as yourself.\nYou are as good as yourself.\n\nRomeo:\nYou are the sum of yourself and Juliet.\nSpeak your mind!\nYou are the sum of yourself and a flower.\nSpeak your mind!"
      },
      {
        "id": "act-countdown",
        "title": "Act I Countdown",
        "description": "Start at 5 and subtract a pig, which is worth -1, after each number.",
        "code": "Romeo, a young man.\n\nAct I: The balcony.\nScene I: Midnight.\n\n[Enter Romeo]\n\nRomeo:\nYou are as good as a hero.\nYou are as good as yourself.\nYou are the sum of yourself and a flower.\nOpen your heart!\nYou are the sum of yourself and a pig.\nOpen your heart!\nYou are the sum of yourself and a pig.\nOpen your heart!\nYou are the sum of yourself and a pig.\nOpen your heart!\nYou are the sum of yourself and a pig.\nOpen your heart!\nYou are the sum of yourself and a pig.\nOpen your heart!"
      },
      {
        "id": "comparison-jump",
        "title": "Comparison & Scene Jump",
        "description": "Romeo is greater than Juliet, so the play skips to Scene II instead of printing -2.",
        "code": "Romeo, a young man.\nJuliet, a lady.\n\nAct I: The contest.\nScene I: The courtyard.\n\n[Enter Romeo and Juliet]\n\nRomeo:\nYou are as good as a hero.\n\nJuliet:\nYou are as quiet as a flower.\n\nRomeo:\nAm I better than you?\nIf so, let us proceed to Scene II.\nYou are as good as a pig.\nOpen your heart!\n\nScene II: The victory.\nYou are as good as a hero.\nOpen your heart!"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "orca",
    "name": "ORCA",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Spatial Grid & Signal Propagation",
    "summary": "ORCA is a 2D livecoding grid. Every frame scans the grid and lets operators read and write their neighbours, so signals travel through space instead of a call stack.",
    "dsaTakeaway": "A frame is a sweep over a 2D array with local reads and writes. Movement, clocks, counters, and arithmetic are all neighbour updates, the same pattern used by cellular automata and dataflow systems.",
    "cheatSheet": [
      {
        "command": "D",
        "label": "Clock divider",
        "description": "Emits a * bang to the east every other frame.",
        "trySnippet": "D.",
        "displaySnippet": "D."
      },
      {
        "command": "E W N S",
        "label": "Moving letters",
        "description": "Walk one cell in the named direction each frame.",
        "trySnippet": "E.......",
        "displaySnippet": "E......."
      },
      {
        "command": "C",
        "label": "Frame counter",
        "description": "Writes the last digit of the frame number to the east.",
        "trySnippet": "C.;",
        "displaySnippet": "C.;"
      },
      {
        "command": "+",
        "label": "Grid adder",
        "description": "Adds west and north, then writes the result south.",
        "trySnippet": ".3.\n4+.\n...",
        "displaySnippet": ".3.\n4+.\n..."
      },
      {
        "command": "G",
        "label": "Generator",
        "description": "Emits a * bang to the east every third frame.",
        "trySnippet": "G.",
        "displaySnippet": "G."
      },
      {
        "command": ";",
        "label": "Print note",
        "description": "Prints the character to its west.",
        "trySnippet": "C.;",
        "displaySnippet": "C.; prints 0, 1, 2..."
      }
    ],
    "examples": [
      {
        "id": "clock-pulse",
        "title": "Clock Pulse (D + *)",
        "description": "The D operator toggles a bang into the cell to its right every other frame.",
        "code": "D."
      },
      {
        "id": "walking-letter",
        "title": "Walking Letter (E)",
        "description": "The E glyph moves one cell east per frame until it reaches the edge.",
        "code": "E......."
      },
      {
        "id": "grid-adder",
        "title": "Grid Adder (+)",
        "description": "The + reads 4 from the west and 3 from the north, then writes 7 to the south.",
        "code": ".3.\n4+.\n..."
      },
      {
        "id": "counter-synth",
        "title": "Counter Synthesizer (C)",
        "description": "C writes the frame digit east, then the semicolon prints it.",
        "code": "C.;"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "malbolge",
    "name": "Malbolge",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "Ternary ALU & Self-Modifying Code",
    "summary": "Malbolge is a self-modifying ternary machine. Every instruction is decoded from its own memory cell, then that cell is enciphered, so the program rewrites itself as it runs.",
    "dsaTakeaway": "Self-modifying code makes the program and the data the same structure. Ternary arithmetic and a substitution cipher turn a tiny instruction set into a machine that is hard to predict by hand.",
    "cheatSheet": [
      {
        "command": "crz",
        "label": "Crazy trit operation",
        "description": "Combine A with mem[D] one trit at a time, then store the result in both.",
        "trySnippet": ">P",
        "displaySnippet": ">P"
      },
      {
        "command": "rotr",
        "label": "Rotate mem[D]",
        "description": "Rotate the ternary digits of mem[D] right and copy the result to A.",
        "trySnippet": "'P",
        "displaySnippet": "'P"
      },
      {
        "command": "out",
        "label": "Print A",
        "description": "Output A modulo 256 as a character.",
        "trySnippet": "''B$@\"]!<54XE",
        "displaySnippet": "13-byte program that prints Hi"
      },
      {
        "command": "encipher",
        "label": "Mutate the instruction",
        "description": "After each step, the executed cell is replaced through the 94-character cipher.",
        "trySnippet": ">P",
        "displaySnippet": ">P"
      },
      {
        "command": "halt",
        "label": "Stop",
        "description": "The halt opcode returns before enciphering or incrementing.",
        "trySnippet": "Q",
        "displaySnippet": "Q"
      }
    ],
    "examples": [
      {
        "id": "print-hi",
        "title": "Print Hi (Pre-encoded)",
        "description": "A short pre-encoded program that prints Hi in fourteen machine steps.",
        "code": "''B$@\"]!<54XE"
      },
      {
        "id": "crazy-math",
        "title": "Crazy (crz) Trit Math",
        "description": "The first cell decodes to crz. Scrub to step 1 to see A combine with mem[D] trit by trit.",
        "code": ">P"
      },
      {
        "id": "self-scramble",
        "title": "Self-Scrambling Instruction Demo",
        "description": "The first instruction rotates mem[0], writes it back, then the cell is enciphered before halt.",
        "code": "'P"
      },
      {
        "id": "classic-hello",
        "title": "Classic Hello World Snippet",
        "description": "The 64-character classic Malbolge Hello World program.",
        "code": "(=<`#9]~6ZY32Vx/4Rs+0No-&Jk)\"Fh}|Bcy?`=*z]Kw%oG4UUS0/@-ejc(:'8dc"
      }
    ],
    "acceptsInput": true,
    "inputLabel": "Input",
    "inputPlaceholder": "Characters for the in instruction",
    "inputHint": "The in opcode reads one character from this buffer.",
    "hasCustomEditor": false
  },
  {
    "id": "intercal",
    "name": "INTERCAL",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Politeness Ratio & Bit Interleaving",
    "summary": "INTERCAL is a deliberately awkward language with 16-bit variables, Roman numeral output, and bit operations. It also enforces a politeness rule: 20% to 33% of statements must say PLEASE.",
    "dsaTakeaway": "Mingle interleaves bits and select masks them, which are the same bit-gathering ideas used in compression and hashing. The politeness rule is a parser-wide constraint, not a local syntax check.",
    "cheatSheet": [
      {
        "command": "PLEASE DO",
        "label": "Politeness",
        "description": "Between one fifth and one third of statements must start with PLEASE.",
        "trySnippet": "PLEASE DO .1 <- #4\nDO .2 <- #6\nDO .1 <- .2\nDO READ OUT .1",
        "displaySnippet": "PLEASE DO .1 <- #4"
      },
      {
        "command": "<-",
        "label": "Assignment",
        "description": "Store a 16-bit value in a .N variable.",
        "trySnippet": "PLEASE DO .1 <- #4\nDO .2 <- #6\nDO .1 <- .2\nDO READ OUT .1",
        "displaySnippet": ".1 <- .2"
      },
      {
        "command": "#",
        "label": "Constant",
        "description": "A # prefix makes a numeric constant.",
        "trySnippet": "PLEASE DO .1 <- #4\nDO .2 <- #6\nDO .1 <- .2\nDO READ OUT .1",
        "displaySnippet": "#6"
      },
      {
        "command": "$",
        "label": "Mingle",
        "description": "Interleave the bits of two operands into one 16-bit result.",
        "trySnippet": "PLEASE DO .1 <- #12\nDO .2 <- #9\nDO .3 <- $ .1 .2\nDO READ OUT .3",
        "displaySnippet": "$ .1 .2"
      },
      {
        "command": "~",
        "label": "Select",
        "description": "Keep the bits of the first operand where the mask has 1s.",
        "trySnippet": "PLEASE DO .1 <- #255\nDO .2 <- #170\nDO .3 <- ~ .1 .2\nDO READ OUT .3",
        "displaySnippet": "~ .1 .2"
      },
      {
        "command": "READ OUT",
        "label": "Roman output",
        "description": "Print a variable as Roman numerals.",
        "trySnippet": "PLEASE DO .1 <- #4\nDO .2 <- #6\nDO .1 <- .2\nDO READ OUT .1",
        "displaySnippet": "READ OUT .1"
      },
      {
        "command": "GIVE UP",
        "label": "Halt",
        "description": "Stop the program.",
        "trySnippet": "PLEASE DO .1 <- #3\nDO READ OUT .1\nDO GIVE UP",
        "displaySnippet": "DO GIVE UP"
      }
    ],
    "examples": [
      {
        "id": "polite-assignment",
        "title": "Polite Assignment & Roman Output",
        "description": "One PLEASE among four statements is a 25% politeness ratio. .1 becomes 6 and prints VI.",
        "code": "PLEASE DO .1 <- #4\nDO .2 <- #6\nDO .1 <- .2\nDO READ OUT .1"
      },
      {
        "id": "mingle",
        "title": "Bitwise Mingle ($) Weaver",
        "description": "12 and 9 weave into 0x00E1, or 225, which prints as CCXXV.",
        "code": "PLEASE DO .1 <- #12\nDO .2 <- #9\nDO .3 <- $ .1 .2\nDO READ OUT .3"
      },
      {
        "id": "select",
        "title": "Bitwise Select (~) Mask",
        "description": "255 selected by mask 170 keeps the alternating bits, giving 170 and CLXX.",
        "code": "PLEASE DO .1 <- #255\nDO .2 <- #170\nDO .3 <- ~ .1 .2\nDO READ OUT .3"
      },
      {
        "id": "too-rude",
        "title": "Too Rude Compiler Error Demo",
        "description": "Five statements and zero PLEASE is 0%, below the 20% minimum.",
        "code": "DO .1 <- #1\nDO .1 <- #2\nDO .1 <- #3\nDO .1 <- #4\nDO GIVE UP"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "velato",
    "name": "Velato",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Interval Deltas & Stack VM",
    "summary": "Velato turns a melody into a stack program. The first note is the root, and each later interval from that root selects a command.",
    "dsaTakeaway": "The note sequence is a token stream, and interval arithmetic is the opcode decoder. A root register plus a stack is enough to make music behave like code.",
    "cheatSheet": [
      {
        "command": "first note",
        "label": "Set the root",
        "description": "The first note becomes the reference pitch for every interval.",
        "trySnippet": "C4 D4 D4 D4 D#4 E4 B4",
        "displaySnippet": "C4 is the root"
      },
      {
        "command": "+2",
        "label": "Push next interval",
        "description": "The next note is data: its interval from the root is pushed.",
        "trySnippet": "C4 D4 D4 B4",
        "displaySnippet": "C4 D4 D4 pushes 2"
      },
      {
        "command": "+4",
        "label": "Add",
        "description": "Pop two values and push their sum.",
        "trySnippet": "C4 D4 D4 D4 D#4 E4 B4",
        "displaySnippet": "E4 adds"
      },
      {
        "command": "+5",
        "label": "Subtract",
        "description": "Pop two values and push the second minus the first.",
        "trySnippet": "C4 D4 D#4 D4 D4 F4 B4",
        "displaySnippet": "F4 subtracts"
      },
      {
        "command": "+7",
        "label": "Multiply",
        "description": "Pop two values and push their product.",
        "trySnippet": "C4 D4 D4 D4 D#4 G4 B4",
        "displaySnippet": "G4 multiplies"
      },
      {
        "command": "+9",
        "label": "Print character",
        "description": "Pop a value and print it as ASCII.",
        "trySnippet": "C4 D4 G#4 D4 A4 G4 A4 D4 A4 D4 G#4 G4 D4 C#4 E4 A4",
        "displaySnippet": "prints HI"
      },
      {
        "command": "+11",
        "label": "Print number",
        "description": "Pop a value and print it as a decimal number.",
        "trySnippet": "C4 D4 D4 D4 D#4 E4 B4",
        "displaySnippet": "B4 prints the stack top"
      },
      {
        "command": "+12",
        "label": "Reset root",
        "description": "Make the current note the new root.",
        "trySnippet": "C4 D4 D4 C5 D5 D5 B5",
        "displaySnippet": "C5 resets the root"
      }
    ],
    "examples": [
      {
        "id": "major-triad",
        "title": "Major Triad Math (2 + 3)",
        "description": "Push 2, push 3, add, then print the number 5.",
        "code": "C4 D4 D4 D4 D#4 E4 B4"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\" Melody",
        "description": "Build 72 and print H, then rebuild 73 and print I.",
        "code": "C4 D4 G#4 D4 A4 G4 A4 D4 A4 D4 G#4 G4 D4 C#4 E4 A4"
      },
      {
        "id": "octave-reset",
        "title": "Octave Reset Demo",
        "description": "C5 is twelve semitones above the root, so it becomes the new root.",
        "code": "C4 D4 D4 C5 D5 D5 B5"
      },
      {
        "id": "scale-counter",
        "title": "Musical Scale Counter",
        "description": "Push a small interval set, then print the stack top three times.",
        "code": "C4 D4 D4 D4 D#4 D4 F4 B4 B4 B4"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "thue",
    "name": "Thue",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "String Rewriting & Formal Grammars",
    "summary": "Thue is a string rewriting system. It repeatedly finds a rule's left side in the data and replaces it with the right side, and can print text from a rule that starts with ~.",
    "dsaTakeaway": "Rewriting is a formal grammar in motion. The data string is the state, the rules are transitions, and termination happens when none apply.",
    "cheatSheet": [
      {
        "command": "lhs::=rhs",
        "label": "A rewrite rule",
        "description": "Find lhs in the data and replace it with rhs.",
        "trySnippet": "1$::=$0\n0$::=1\n$::=1\n::=\n1011$",
        "displaySnippet": "1$::=$0"
      },
      {
        "command": "::=",
        "label": "Separator",
        "description": "Rules come first, then a line with exactly ::=, then the starting data.",
        "trySnippet": "1$::=$0\n0$::=1\n$::=1\n::=\n1011$",
        "displaySnippet": "rules\\n::=\\ndata"
      },
      {
        "command": "~text",
        "label": "Print from the right side",
        "description": "A right side starting with ~ prints the rest and inserts nothing.",
        "trySnippet": "start::=~Hello World!\n::=\nstart",
        "displaySnippet": "start::=~Hello World!"
      },
      {
        "command": "leftmost",
        "label": "Deterministic matching",
        "description": "The leftmost matching rule occurrence fires first.",
        "trySnippet": "+1::=1+\n+::=\n::=\n111+11",
        "displaySnippet": "111+11"
      },
      {
        "command": "halt",
        "label": "No match remains",
        "description": "The program ends when no rule matches the data.",
        "trySnippet": "()::=\n::=\n(())",
        "displaySnippet": "(())"
      },
      {
        "command": "::= (empty rhs)",
        "label": "Delete a substring",
        "description": "An empty right side removes the matched text.",
        "trySnippet": "()::=\n::=\n(())",
        "displaySnippet": "()::="
      }
    ],
    "examples": [
      {
        "id": "binary-increment",
        "title": "Binary Incrementer",
        "description": "The $ marker carries left through 1s, flipping them to 0, until a 0 becomes 1. 1011 becomes 1100.",
        "code": "1$::=$0\n0$::=1\n$::=1\n::=\n1011$"
      },
      {
        "id": "parens-validator",
        "title": "Parentheses Validator",
        "description": "Each () pair is deleted until the string is empty or no rule matches.",
        "code": "()::=\n::=\n(())"
      },
      {
        "id": "unary-addition",
        "title": "Unary Addition (111+11)",
        "description": "The plus moves right across the ones, then disappears: 11111.",
        "code": "+1::=1+\n+::=\n::=\n111+11"
      },
      {
        "id": "hello-printer",
        "title": "Hello World Printer (~)",
        "description": "The start symbol rewrites into a printing rule.",
        "code": "start::=~Hello World!\n::=\nstart"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "false",
    "name": "FALSE",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "Stack-Based Lambda Execution",
    "summary": "FALSE is a compact stack language. Numbers and lambda blocks share one stack, and single characters are operators that manipulate it.",
    "dsaTakeaway": "Quoted blocks turn code into data, and ! and # execute that data. The stack plus a 26-slot variable map is a tiny virtual machine with higher-order control flow.",
    "cheatSheet": [
      {
        "command": "2 3 + .",
        "label": "Numbers and arithmetic",
        "description": "Integers push, and + - * / pop two and push the result.",
        "trySnippet": "2 3 + .",
        "displaySnippet": "2 3 + ."
      },
      {
        "command": "$ % \\ @",
        "label": "Stack words",
        "description": "DUP, DROP, SWAP, and ROT.",
        "trySnippet": "1 2 3 \\ @ . . .",
        "displaySnippet": "1 2 3 \\ @ . . ."
      },
      {
        "command": "[ ... ]",
        "label": "Lambda block",
        "description": "A bracketed block is a value until something executes it.",
        "trySnippet": "[2 3 +]! .",
        "displaySnippet": "[2 3 +]"
      },
      {
        "command": "!",
        "label": "Execute a block",
        "description": "Pop a lambda block and run it.",
        "trySnippet": "[2 3 +]! .",
        "displaySnippet": "[2 3 +]!"
      },
      {
        "command": "#",
        "label": "While loop",
        "description": "Pop a body block and a condition block. Repeat while the condition is nonzero.",
        "trySnippet": "3 a: [a; 0 >] [a; . a; 1 - a:] #",
        "displaySnippet": "[cond] [body] #"
      },
      {
        "command": "a: a;",
        "label": "Variables",
        "description": "Store into a letter with : and fetch it with ;.",
        "trySnippet": "3 a: [a; 0 >] [a; . a; 1 - a:] #",
        "displaySnippet": "3 a: a; ."
      },
      {
        "command": ". ,",
        "label": "Output",
        "description": "Dot prints an integer. Comma prints an ASCII character.",
        "trySnippet": "72 , 73 ,",
        "displaySnippet": "72 , 73 ,"
      }
    ],
    "examples": [
      {
        "id": "stack-rotation",
        "title": "Stack Rotation (@ & \\)",
        "description": "Swap the top two, rotate the top three, then print 1 2 3.",
        "code": "1 2 3 \\ @ . . ."
      },
      {
        "id": "lambda-execution",
        "title": "Lambda Execution ([2 3 +]!)",
        "description": "The block is data until ! runs it. Its 5 stays on the stack for the dot.",
        "code": "[2 3 +]! ."
      },
      {
        "id": "countdown-while",
        "title": "Countdown While Loop (#)",
        "description": "The condition block checks a > 0. The body prints a and decrements it.",
        "code": "3 a: [a; 0 >] [a; . a; 1 - a:] #"
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Push the ASCII codes for H and I and print each as a character.",
        "code": "72 , 73 ,"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "treelang",
    "name": "TreeLang",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "N-Ary Tree Traversal (DFS)",
    "summary": "TreeLang is an indentation-shaped tree. Each line is a node, and execution walks depth-first, returning values from children to parents.",
    "dsaTakeaway": "A tree is a recursive data structure, and post-order traversal is the natural evaluator. Branch nodes can choose whether a subtree is visited at all.",
    "cheatSheet": [
      {
        "command": "VAL n",
        "label": "A leaf value",
        "description": "Return an integer from a leaf node.",
        "trySnippet": "ROOT\n  OUT\n    ADD\n      VAL 2\n      MUL\n        VAL 3\n        VAL 4",
        "displaySnippet": "VAL 2"
      },
      {
        "command": "ADD",
        "label": "Sum children",
        "description": "Evaluate every child and return their sum.",
        "trySnippet": "ROOT\n  OUT\n    ADD\n      VAL 2\n      MUL\n        VAL 3\n        VAL 4",
        "displaySnippet": "ADD"
      },
      {
        "command": "MUL",
        "label": "Multiply children",
        "description": "Evaluate every child and return their product.",
        "trySnippet": "ROOT\n  OUT\n    ADD\n      VAL 2\n      MUL\n        VAL 3\n        VAL 4",
        "displaySnippet": "MUL"
      },
      {
        "command": "IF_POS",
        "label": "Conditional subtree",
        "description": "Evaluate child 1. If positive, run child 2, otherwise run child 3.",
        "trySnippet": "ROOT\n  OUT\n    IF_POS\n      VAL 1\n      VAL 72\n      VAL 0",
        "displaySnippet": "IF_POS"
      },
      {
        "command": "OUT",
        "label": "Print child values",
        "description": "Print each child value as a character when printable, otherwise as a number.",
        "trySnippet": "ROOT\n  OUT\n    ADD\n      VAL 72\n      VAL 0",
        "displaySnippet": "OUT"
      },
      {
        "command": "indent",
        "label": "The tree shape",
        "description": "Indentation decides which node is the parent.",
        "trySnippet": "ROOT\n  OUT\n    ADD\n      ADD\n        ADD\n          VAL 1\n          VAL 2\n        VAL 3\n      VAL 4",
        "displaySnippet": "ROOT\\n  OUT\\n    ADD"
      }
    ],
    "examples": [
      {
        "id": "arithmetic",
        "title": "Arithmetic Expression Tree",
        "description": "2 + (3 * 4) evaluates bottom-up to 14.",
        "code": "ROOT\n  OUT\n    ADD\n      VAL 2\n      MUL\n        VAL 3\n        VAL 4"
      },
      {
        "id": "conditional",
        "title": "Conditional Branch Subtree",
        "description": "IF_POS sees 1, runs the true branch, and skips the false subtree.",
        "code": "ROOT\n  OUT\n    IF_POS\n      VAL 1\n      VAL 72\n      VAL 0"
      },
      {
        "id": "deep-sum",
        "title": "Deep Nested Sum",
        "description": "Four values bubble up through three nested ADD nodes to 10.",
        "code": "ROOT\n  OUT\n    ADD\n      ADD\n        ADD\n          VAL 1\n          VAL 2\n        VAL 3\n      VAL 4"
      },
      {
        "id": "ascii-tree",
        "title": "ASCII Character Tree",
        "description": "The value 72 is printable, so OUT renders it as H.",
        "code": "ROOT\n  OUT\n    ADD\n      VAL 72\n      VAL 0"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "arnoldc",
    "name": "ArnoldC",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "Imperative Keyword VM",
    "summary": "ArnoldC is an imperative keyword language shaped like action-movie one-liners. Every statement maps to a small VM instruction: declare, stage an accumulator, assign, branch, loop, print, or terminate.",
    "dsaTakeaway": "The dramatic phrases are just tokens for a conventional imperative machine. The chopper is a staging register, and if/while blocks compile into jumps.",
    "cheatSheet": [
      {
        "command": "IT'S SHOWTIME",
        "label": "Start and end",
        "description": "Open the program. YOU HAVE BEEN TERMINATED closes it.",
        "trySnippet": "IT'S SHOWTIME\nTALK TO THE HAND \"HASTA LA VISTA\"\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "IT'S SHOWTIME ... TERMINATED"
      },
      {
        "command": "HEY CHRISTMAS TREE x",
        "label": "Declare a variable",
        "description": "The next YOU SET US UP initializes it.",
        "trySnippet": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 2\nGET TO THE CHOPPER x\nHERE IS MY INVITATION 2\nGET UP 3\nYOU'RE FIRED 4\nENOUGH TALK\nTALK TO THE HAND x\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "HEY CHRISTMAS TREE x"
      },
      {
        "command": "GET TO THE CHOPPER x",
        "label": "Stage an assignment",
        "description": "The chopper accumulates a value until ENOUGH TALK stores it.",
        "trySnippet": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 2\nGET TO THE CHOPPER x\nHERE IS MY INVITATION 2\nGET UP 3\nYOU'RE FIRED 4\nENOUGH TALK\nTALK TO THE HAND x\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "CHOPPER x"
      },
      {
        "command": "GET UP 3 / GET DOWN 1",
        "label": "Accumulator math",
        "description": "Add, subtract, or multiply inside the chopper.",
        "trySnippet": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 2\nGET TO THE CHOPPER x\nHERE IS MY INVITATION 2\nGET UP 3\nYOU'RE FIRED 4\nENOUGH TALK\nTALK TO THE HAND x\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "GET UP 3"
      },
      {
        "command": "BECAUSE ... SAY PLEASE x",
        "label": "If / else",
        "description": "BULLSHIT marks else. NO RESPECT FOR LOGIC closes it.",
        "trySnippet": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 1\nBECAUSE I'M GOING TO SAY PLEASE x\nTALK TO THE HAND \"YES\"\nBULLSHIT\nTALK TO THE HAND \"NO\"\nYOU HAVE NO RESPECT FOR LOGIC\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "SAY PLEASE x"
      },
      {
        "command": "STICK AROUND n",
        "label": "While loop",
        "description": "Loop while the variable is nonzero. CHILL jumps back.",
        "trySnippet": "IT'S SHOWTIME\nHEY CHRISTMAS TREE n\nYOU SET US UP 3\nSTICK AROUND n\nTALK TO THE HAND n\nGET TO THE CHOPPER n\nHERE IS MY INVITATION n\nGET DOWN 1\nENOUGH TALK\nCHILL\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "STICK AROUND n"
      },
      {
        "command": "TALK TO THE HAND",
        "label": "Print",
        "description": "Print a number or a quoted string.",
        "trySnippet": "IT'S SHOWTIME\nTALK TO THE HAND \"HASTA LA VISTA\"\nYOU HAVE BEEN TERMINATED",
        "displaySnippet": "TALK TO THE HAND \"HASTA LA VISTA\""
      }
    ],
    "examples": [
      {
        "id": "basic-math",
        "title": "Basic Math (CHOPPER)",
        "description": "2 + 3 is 5, then 5 * 4 is 20.",
        "code": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 2\nGET TO THE CHOPPER x\nHERE IS MY INVITATION 2\nGET UP 3\nYOU'RE FIRED 4\nENOUGH TALK\nTALK TO THE HAND x\nYOU HAVE BEEN TERMINATED"
      },
      {
        "id": "branching",
        "title": "Branching (SAY PLEASE / BULLSHIT)",
        "description": "x is 1, so the true branch prints YES.",
        "code": "IT'S SHOWTIME\nHEY CHRISTMAS TREE x\nYOU SET US UP 1\nBECAUSE I'M GOING TO SAY PLEASE x\nTALK TO THE HAND \"YES\"\nBULLSHIT\nTALK TO THE HAND \"NO\"\nYOU HAVE NO RESPECT FOR LOGIC\nYOU HAVE BEEN TERMINATED"
      },
      {
        "id": "countdown",
        "title": "Countdown (STICK AROUND)",
        "description": "The loop prints 3, 2, 1 and exits when n reaches 0.",
        "code": "IT'S SHOWTIME\nHEY CHRISTMAS TREE n\nYOU SET US UP 3\nSTICK AROUND n\nTALK TO THE HAND n\nGET TO THE CHOPPER n\nHERE IS MY INVITATION n\nGET DOWN 1\nENOUGH TALK\nCHILL\nYOU HAVE BEEN TERMINATED"
      },
      {
        "id": "hasta",
        "title": "Print \"HASTA LA VISTA\"",
        "description": "A string goes straight to the dramatic console.",
        "code": "IT'S SHOWTIME\nTALK TO THE HAND \"HASTA LA VISTA\"\nYOU HAVE BEEN TERMINATED"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "rockstar",
    "name": "Rockstar",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Poetic-Literal Lexing & Variables",
    "summary": "Rockstar is a line-based language wrapped in rock lyrics. Poetic number literals turn word lengths into digits, and ordinary statements assign, compare, loop, and shout values.",
    "dsaTakeaway": "The lexer has to decide when a phrase is a variable and when it is a number. Multi-word names and context-sensitive literals are why parsing natural-looking syntax is harder than it looks.",
    "cheatSheet": [
      {
        "command": "a lovestruck ladykiller",
        "label": "Poetic number literal",
        "description": "Each word becomes its letter count mod 10. 1, 10, 10 becomes 100.",
        "trySnippet": "Put a lovestruck ladykiller into Tommy\nShout Tommy",
        "displaySnippet": "1 10 10 -> 100"
      },
      {
        "command": "my heart",
        "label": "Common variable",
        "description": "Variable names can be several words.",
        "trySnippet": "Put 5 into my heart\nBuild my heart up\nBuild my heart up\nKnock my heart down\nShout my heart",
        "displaySnippet": "my heart"
      },
      {
        "command": "Put ... into ...",
        "label": "Assignment",
        "description": "Store an expression in a variable.",
        "trySnippet": "Put 5 into my heart\nBuild my heart up\nBuild my heart up\nKnock my heart down\nShout my heart",
        "displaySnippet": "Put 5 into my heart"
      },
      {
        "command": "Build up / Knock down",
        "label": "Increment and decrement",
        "description": "Add or subtract one from a variable.",
        "trySnippet": "Put 5 into my heart\nBuild my heart up\nBuild my heart up\nKnock my heart down\nShout my heart",
        "displaySnippet": "Build my heart up"
      },
      {
        "command": "If / Else",
        "label": "Conditional",
        "description": "Indented lines belong to the branch.",
        "trySnippet": "Put 3 into the tears\nIf the tears is greater than 2\n  Shout \"LOUD\"\nElse\n  Shout \"quiet\"",
        "displaySnippet": "If the tears is greater than 2"
      },
      {
        "command": "While",
        "label": "Loop",
        "description": "Repeat an indented body while the condition holds.",
        "trySnippet": "Put 1 into the verse\nWhile the verse is less than 6\n  If the verse is 3\n    Shout \"Fizz\"\n  Else\n    If the verse is 5\n      Shout \"Buzz\"\n    Else\n      Shout the verse\n  Build the verse up",
        "displaySnippet": "While the verse is less than 6"
      },
      {
        "command": "Shout",
        "label": "Output",
        "description": "Print an expression to the amp console.",
        "trySnippet": "Put a lovestruck ladykiller into Tommy\nShout Tommy",
        "displaySnippet": "Shout Tommy"
      }
    ],
    "examples": [
      {
        "id": "poetic-decoder",
        "title": "Poetic Number Decoder",
        "description": "Word lengths 1, 10, 10 become 100, then Tommy shouts it.",
        "code": "Put a lovestruck ladykiller into Tommy\nShout Tommy"
      },
      {
        "id": "build-knock",
        "title": "Build Up & Knock Down",
        "description": "A multi-word variable goes 5 to 6 to 7 to 6.",
        "code": "Put 5 into my heart\nBuild my heart up\nBuild my heart up\nKnock my heart down\nShout my heart"
      },
      {
        "id": "conditional-ballad",
        "title": "Conditional Ballad",
        "description": "3 is greater than 2, so the true branch shouts LOUD.",
        "code": "Put 3 into the tears\nIf the tears is greater than 2\n  Shout \"LOUD\"\nElse\n  Shout \"quiet\""
      },
      {
        "id": "fizzbuzz-chorus",
        "title": "FizzBuzz Chorus",
        "description": "A five-beat loop prints 1, 2, Fizz, 4, Buzz.",
        "code": "Put 1 into the verse\nWhile the verse is less than 6\n  If the verse is 3\n    Shout \"Fizz\"\n  Else\n    If the verse is 5\n      Shout \"Buzz\"\n    Else\n      Shout the verse\n  Build the verse up"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "grass",
    "name": "Grass",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "De Bruijn Closures & Functional VM",
    "summary": "Grass is a tiny functional language of w, W, and v tokens. A run of w opens a function, W groups resolve De Bruijn indices, and v separates chunks.",
    "dsaTakeaway": "De Bruijn indices replace variable names with distance from the binder. A closure carries its body and environment, and the SECD-style stack shows how application rewrites the machine.",
    "cheatSheet": [
      {
        "command": "w / W / v only",
        "label": "The alphabet",
        "description": "Everything else is ignored. Full-width ｗ, Ｗ, and ｖ count too.",
        "trySnippet": "WwwwwwWwww",
        "displaySnippet": "WwwwwwWwww"
      },
      {
        "command": "leading w run",
        "label": "Function arity",
        "description": "A chunk that starts with w defines a closure with that many parameters.",
        "trySnippet": "wWww",
        "displaySnippet": "wWww has arity 1"
      },
      {
        "command": "W + k w",
        "label": "De Bruijn index",
        "description": "Resolve index k-2 in the current environment.",
        "trySnippet": "wWww",
        "displaySnippet": "Www resolves #0"
      },
      {
        "command": "#0 #1 #2 #3",
        "label": "Starting environment",
        "description": "In, 119, Succ, Out. Later chunks add closures above them.",
        "trySnippet": "WwwwwwWwww",
        "displaySnippet": "Out is #3 and 119 is #1"
      },
      {
        "command": "v",
        "label": "Chunk separator",
        "description": "Each chunk is a definition or an application, executed in order.",
        "trySnippet": "WwwwwwWwwwvWwwwwwWwwwwWwww",
        "displaySnippet": "print w then run Succ"
      },
      {
        "command": "Out",
        "label": "Character output",
        "description": "Out(119) prints w. Out(Succ(119)) prints x.",
        "trySnippet": "WwwwwwWwwwwWwww",
        "displaySnippet": "WwwwwwWwwwwWwww"
      },
      {
        "command": "Succ",
        "label": "Successor",
        "description": "Succ(n) returns (n + 1) mod 256.",
        "trySnippet": "WwwwwwWwwwwWwww",
        "displaySnippet": "Succ(119) = 120"
      }
    ],
    "concepts": [
      {
        "id": "grass-encoding",
        "title": "Reading the tokens",
        "body": "Chunks are separated by v. A chunk starting with w defines a closure, and the leading w count is its arity. Inside a body, W followed by k w characters resolves De Bruijn index k-2. The starting environment is #0 In, #1 the integer 119, #2 Succ, and #3 Out."
      }
    ],
    "examples": [
      {
        "id": "print-w",
        "title": "Print 'w' Primitive",
        "description": "Resolve Out and 119, then apply Out to it.",
        "code": "WwwwwwWwww"
      },
      {
        "id": "succ",
        "title": "Successor (Succ) Application",
        "description": "Out(Succ(119)) becomes Out(120), which prints x.",
        "code": "WwwwwwWwwwwWwww"
      },
      {
        "id": "identity",
        "title": "Identity Closure (wWww)",
        "description": "The body resolves #0, the only argument.",
        "code": "wWww"
      },
      {
        "id": "multi",
        "title": "Multi-Char Output",
        "description": "Two chunks print w and then x.",
        "code": "WwwwwwWwwwvWwwwwwWwwwwWwww"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "hexagony",
    "name": "Hexagony",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "Hexagonal Grids & 6-Way Vectors",
    "summary": "Hexagony folds source into a hexagon and walks it with a six-way instruction pointer. Memory is a small ring, and arithmetic combines the current cell with the next one.",
    "dsaTakeaway": "Hexagonal grids use axial coordinates instead of rows and columns. A six-direction pointer plus mirrors is a compact way to encode control flow in geometry.",
    "cheatSheet": [
      {
        "command": "E SE SW W NW NE",
        "label": "Six directions",
        "description": "The instruction pointer moves along one of six hex edges.",
        "trySnippet": "...............................................................2}3{+!@.........................................................",
        "displaySnippet": "start facing E"
      },
      {
        "command": "/ \\ _ |",
        "label": "Mirrors",
        "description": "Reflect the pointer using the hex geometry.",
        "trySnippet": "............................................................|.....|............................................................",
        "displaySnippet": "bounce between | mirrors"
      },
      {
        "command": "< >",
        "label": "Conditional turns",
        "description": "Turn based on the sign of the current memory cell.",
        "trySnippet": "...............................................................1>............!............@....................................",
        "displaySnippet": "positive turns right"
      },
      {
        "command": "0-9 + - * :",
        "label": "Memory arithmetic",
        "description": "Digits set the current cell. Arithmetic uses the next cell in the pointer direction.",
        "trySnippet": "...............................................................2}3{+!@.........................................................",
        "displaySnippet": "2 } 3 { +"
      },
      {
        "command": "{ } \"",
        "label": "Memory pointer",
        "description": "Move around the six-cell ring or reverse its direction.",
        "trySnippet": "...............................................................2}3{+!@.........................................................",
        "displaySnippet": "{ } changes the cell"
      },
      {
        "command": "! ; @",
        "label": "Output and halt",
        "description": "Print an integer, print a character, or stop.",
        "trySnippet": "......................................................................................................................................................................................................8}9{*;}1{+;@...........................................................................................................................................................................................",
        "displaySnippet": "prints HI"
      }
    ],
    "examples": [
      {
        "id": "mirror-bounce",
        "title": "Mirror Bounce Loop",
        "description": "Two vertical mirrors keep reversing the pointer until the step limit.",
        "code": "............................................................|.....|............................................................"
      },
      {
        "id": "hex-math",
        "title": "Hex Arithmetic (2 + 3)",
        "description": "Store 2, move the memory pointer, store 3, move back, add, and print 5.",
        "code": "...............................................................2}3{+!@........................................................."
      },
      {
        "id": "conditional",
        "title": "Conditional Fork (< / >)",
        "description": "A positive memory cell makes > turn southeast into an output and halt.",
        "code": "...............................................................1>............!............@...................................."
      },
      {
        "id": "print-hi",
        "title": "Print \"HI\"",
        "description": "Build 72 and print H, then add 1 and print I.",
        "code": "......................................................................................................................................................................................................8}9{*;}1{+;@..........................................................................................................................................................................................."
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "pathwalk",
    "name": "PathWalk / FolderTree",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "Directory Trees & Depth-First Execution",
    "summary": "PathWalk treats a folder tree as a program. Directories are opcodes, files are numeric data, and indentation builds the control-flow tree.",
    "dsaTakeaway": "A filesystem is a tree, and depth-first execution is a traversal. Folder names select operations while child files supply literals, which is a compact way to encode a stack-free VM.",
    "cheatSheet": [
      {
        "command": "DIR SetVar",
        "label": "Set the variable",
        "description": "Set the variable to the sum of the direct FILE values.",
        "trySnippet": "DIR SetVar\n  FILE count=65\nDIR Print",
        "displaySnippet": "DIR SetVar"
      },
      {
        "command": "DIR Print",
        "label": "Print the variable",
        "description": "Print a character when the value is printable, otherwise the number.",
        "trySnippet": "DIR SetVar\n  FILE count=65\nDIR Print",
        "displaySnippet": "DIR Print"
      },
      {
        "command": "DIR If",
        "label": "Conditional subtree",
        "description": "Run child folders only when the variable is positive.",
        "trySnippet": "DIR SetVar\n  FILE count=72\nDIR If\n  DIR Print",
        "displaySnippet": "DIR If"
      },
      {
        "command": "DIR Loop",
        "label": "Repeat subtree",
        "description": "Repeat child folders once per file count, or once per variable.",
        "trySnippet": "DIR Loop\n  FILE times=3\n  DIR SetVar\n    FILE count=65\n  DIR Print",
        "displaySnippet": "DIR Loop"
      },
      {
        "command": "FILE count=N",
        "label": "Data file",
        "description": "Files supply numeric literals to their parent folder.",
        "trySnippet": "DIR SetVar\n  FILE count=65\nDIR Print",
        "displaySnippet": "FILE count=65"
      },
      {
        "command": "indent",
        "label": "Tree shape",
        "description": "Indentation makes a line a child of the nearest shallower folder.",
        "trySnippet": "DIR Loop\n  FILE times=3\n  DIR SetVar\n    FILE count=65\n  DIR Print",
        "displaySnippet": "nested folders"
      }
    ],
    "examples": [
      {
        "id": "assignment",
        "title": "Folder Variable Assignment",
        "description": "SetVar reads 65 from a file, then Print emits A.",
        "code": "DIR SetVar\n  FILE count=65\nDIR Print"
      },
      {
        "id": "conditional",
        "title": "Conditional Subfolder (If)",
        "description": "A positive variable lets the If folder run its Print child.",
        "code": "DIR SetVar\n  FILE count=72\nDIR If\n  DIR Print"
      },
      {
        "id": "nested-loop",
        "title": "Nested Loop Directory",
        "description": "The Loop folder repeats its children three times, printing AAA.",
        "code": "DIR Loop\n  FILE times=3\n  DIR SetVar\n    FILE count=65\n  DIR Print"
      },
      {
        "id": "ascii-from-files",
        "title": "Print ASCII from File Counts",
        "description": "Two SetVar and Print pairs build HI from file values.",
        "code": "DIR SetVar\n  FILE count=72\nDIR Print\nDIR SetVar\n  FILE count=73\nDIR Print"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "underload",
    "name": "Underload",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Concatenative String Stacks",
    "summary": "Underload is a stack of strings. Parentheses push code as data, and ^ feeds a string back into the instruction stream.",
    "dsaTakeaway": "Code and data are the same type, so a program can quote, transform, and execute itself. This is the core of concatenative metaprogramming.",
    "cheatSheet": [
      {
        "command": "(...)",
        "label": "Push a string",
        "description": "Everything inside the parentheses becomes one stack value.",
        "trySnippet": "(HELLO WORLD)S",
        "displaySnippet": "(HELLO)"
      },
      {
        "command": ":",
        "label": "DUP",
        "description": "Duplicate the top string.",
        "trySnippet": "(abc):S S",
        "displaySnippet": "(abc):"
      },
      {
        "command": "!",
        "label": "DROP",
        "description": "Discard the top string.",
        "trySnippet": "(abc)!",
        "displaySnippet": "(abc)!"
      },
      {
        "command": "~",
        "label": "SWAP",
        "description": "Exchange the top two strings.",
        "trySnippet": "(a)(b)~S",
        "displaySnippet": "(a)(b)~"
      },
      {
        "command": "*",
        "label": "CONCAT",
        "description": "Concatenate the top two strings.",
        "trySnippet": "(Hello)( World)*S",
        "displaySnippet": "(Hello)( World)*"
      },
      {
        "command": "a",
        "label": "Wrap",
        "description": "Wrap the top string in parentheses.",
        "trySnippet": "(abc)a^",
        "displaySnippet": "(abc)a"
      },
      {
        "command": "^",
        "label": "Evaluate",
        "description": "Pop a string and splice it into the instruction stream.",
        "trySnippet": "(abc)a^",
        "displaySnippet": "(abc)a^"
      },
      {
        "command": "S",
        "label": "Print",
        "description": "Output the top string without popping it.",
        "trySnippet": "(HELLO WORLD)S",
        "displaySnippet": "(HELLO WORLD)S"
      }
    ],
    "examples": [
      {
        "id": "concat",
        "title": "String Concatenation (*)",
        "description": "Two literals combine into Hello World and print.",
        "code": "(Hello)( World)*S"
      },
      {
        "id": "quoting-eval",
        "title": "Quoting & Eval (a + ^)",
        "description": "a wraps abc into (abc), then ^ executes that string as code.",
        "code": "(abc)a^"
      },
      {
        "id": "bounded-loop",
        "title": "Infinite / Bounded Loop",
        "description": "The string duplicates itself before evaluation, so the stream grows until the step limit stops it.",
        "code": "(:^):^"
      },
      {
        "id": "hello",
        "title": "Print \"HELLO WORLD\"",
        "description": "Push the whole string and print it.",
        "code": "(HELLO WORLD)S"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "ski",
    "name": "SKI Combinator Calculus",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "Combinator Trees & Graph Reduction",
    "summary": "SKI calculus has three combinators and application. S, K, and I rewrite trees without variables, and any lambda term can be translated into them.",
    "dsaTakeaway": "Combinators are functions with no free variables. Graph reduction removes the need for environments, and the S rule duplicates work, which is why sharing matters in real evaluators.",
    "cheatSheet": [
      {
        "command": "I x",
        "label": "Identity",
        "description": "I returns its argument.",
        "trySnippet": "I a",
        "displaySnippet": "I a"
      },
      {
        "command": "K x y",
        "label": "Kestrel",
        "description": "K keeps the first argument and discards the second.",
        "trySnippet": "K a b",
        "displaySnippet": "K a b"
      },
      {
        "command": "S x y z",
        "label": "Starling",
        "description": "S applies x to z and y to z, then applies the results.",
        "trySnippet": "S I I a",
        "displaySnippet": "S I I a"
      },
      {
        "command": "application",
        "label": "Juxtaposition",
        "description": "Application is left-associative.",
        "trySnippet": "S I I a",
        "displaySnippet": "f x y"
      },
      {
        "command": "a b c",
        "label": "Free constants",
        "description": "Lowercase names are opaque constants.",
        "trySnippet": "K a b",
        "displaySnippet": "a b c"
      },
      {
        "command": "normal form",
        "label": "Stop when irreducible",
        "description": "No S, K, or I redex remains.",
        "trySnippet": "K a b",
        "displaySnippet": "no redex"
      }
    ],
    "examples": [
      {
        "id": "kestrel",
        "title": "Identity & Kestrel (K a b)",
        "description": "K keeps a and throws b away.",
        "code": "K a b"
      },
      {
        "id": "self-application",
        "title": "Self-Application (S I I a)",
        "description": "S duplicates a through I and ends at a a.",
        "code": "S I I a"
      },
      {
        "id": "reversal",
        "title": "Combinator Reversal (S (K (S I)) K a b)",
        "description": "A classic SKI term that eventually returns b a.",
        "code": "S (K (S I)) K a b"
      },
      {
        "id": "omega",
        "title": "Infinite Omega Loop (S I I (S I I))",
        "description": "The expression keeps reducing forever, so the step limit stops it.",
        "code": "S I I (S I I)"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "wireworld",
    "name": "WireWorld",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "Cellular Electron Circuits",
    "summary": "WireWorld is a cellular automaton for electronic circuits. Copper carries electron heads and tails, and a copper cell becomes a head only when one or two neighboring heads excite it.",
    "dsaTakeaway": "Local rules can implement signal propagation, diodes, clocks, and logic. The grid is the circuit and the update is synchronous.",
    "cheatSheet": [
      {
        "command": ".",
        "label": "Empty",
        "description": "Nothing here.",
        "trySnippet": ".H#."
      },
      {
        "command": "#",
        "label": "Copper",
        "description": "A conductor. It becomes a head if exactly 1 or 2 of its 8 neighbors are heads.",
        "trySnippet": ".tH#.\n#...#\n#...#\n#...#\n.###."
      },
      {
        "command": "H",
        "label": "Electron head",
        "description": "Always becomes a tail next tick.",
        "trySnippet": ".H#."
      },
      {
        "command": "t",
        "label": "Electron tail",
        "description": "Always becomes copper next tick.",
        "trySnippet": ".H#."
      },
      {
        "command": "update",
        "label": "Three local rules",
        "description": "H to t, t to #, and # to H only with 1 or 2 head neighbors.",
        "trySnippet": ".tH#.\n#...#\n#...#\n#...#\n.###."
      },
      {
        "command": "8 neighbors",
        "label": "Moore neighborhood",
        "description": "All surrounding cells count, including diagonals.",
        "trySnippet": ".H...H.\n.#...#.\n..#.#..\n...##..\n...##..\n..#.#..\n.#...#.\n.H...H."
      }
    ],
    "examples": [
      {
        "id": "copper-pulse",
        "title": "Copper Wire Pulse",
        "description": "A head travels along a short copper wire.",
        "code": ".H#."
      },
      {
        "id": "diode",
        "title": "One-Way Diode Gate",
        "description": "A directional copper shape guides an electron.",
        "code": "..H#..\n.###..\n.#...."
      },
      {
        "id": "clock",
        "title": "Clock Generator Loop",
        "description": "A head and tail circulate around a closed copper ring.",
        "code": ".tH#.\n#...#\n#...#\n#...#\n.###."
      },
      {
        "id": "xor",
        "title": "XOR Logic Gate",
        "description": "Two input traces meet in a symmetric crossover.",
        "code": ".H...H.\n.#...#.\n..#.#..\n...##..\n...##..\n..#.#..\n.#...#.\n.H...H."
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "fish",
    "name": "><> (Fish)",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "2D Swimming IP & Multi-Register Stacks",
    "summary": "><> is a 2D ocean where a fish swims through instructions. The stack holds numbers, a register holds one extra value, and direction changes steer the cursor.",
    "dsaTakeaway": "A 2D instruction pointer turns a grid into a control-flow graph. The stack supplies data, and the register is a one-slot side channel.",
    "cheatSheet": [
      {
        "command": "> < ^ v",
        "label": "Swim",
        "description": "Set the direction of the instruction pointer.",
        "trySnippet": ">/\\\n \\;",
        "displaySnippet": "> < ^ v"
      },
      {
        "command": "/ \\",
        "label": "Mirrors",
        "description": "Reflect the fish along a diagonal.",
        "trySnippet": ">/\\\n \\;",
        "displaySnippet": "/ \\"
      },
      {
        "command": "0-9 a-f",
        "label": "Push hex",
        "description": "Push a hexadecimal digit.",
        "trySnippet": ">8a*a-o8a*7-o8a*3+o8a*8-o;",
        "displaySnippet": "8 a *"
      },
      {
        "command": "+ - *",
        "label": "Arithmetic",
        "description": "Pop two numbers and push the result.",
        "trySnippet": ">8a*a-o8a*7-o8a*3+o8a*8-o;",
        "displaySnippet": "a *"
      },
      {
        "command": ": ~ $ r l",
        "label": "Stack words",
        "description": "DUP, SWAP, ROT, reverse, and length.",
        "trySnippet": ">12345rlnn;",
        "displaySnippet": "r l"
      },
      {
        "command": "&",
        "label": "Register",
        "description": "Swap the register with the top of the stack.",
        "trySnippet": ">7&n&n;",
        "displaySnippet": "7 & n & n"
      },
      {
        "command": "? _ | #",
        "label": "Control",
        "description": "Conditional skip, horizontal/vertical if, and bridge.",
        "trySnippet": ">0?.1;",
        "displaySnippet": "? pops and skips on 0"
      },
      {
        "command": "n o ;",
        "label": "Output and halt",
        "description": "Print a number, print a character, or stop.",
        "trySnippet": ">8a*a-o8a*7-o8a*3+o8a*8-o;",
        "displaySnippet": "o ;"
      }
    ],
    "examples": [
      {
        "id": "mirror-loop",
        "title": "Mirror Loop (`/` & `\\`)",
        "description": "Mirrors bend the fish through a bounce before ; halts.",
        "code": ">/\\\n \\;"
      },
      {
        "id": "stack-reverse",
        "title": "Stack Reverse & Length (`r` & `l`)",
        "description": "Reverse 1..5, push the length 5, then print 5 and 1.",
        "code": ">12345rlnn;"
      },
      {
        "id": "register",
        "title": "Register Hide-and-Seek (`&`)",
        "description": "The register swaps with the stack top twice.",
        "code": ">7&n&n;"
      },
      {
        "id": "print-fish",
        "title": "Print \"FISH\"",
        "description": "Arithmetic builds each ASCII code before o prints it.",
        "code": ">8a*a-o8a*7-o8a*3+o8a*8-o;"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "wierd",
    "name": "Wierd",
    "category": "esoteric",
    "difficulty": "mind-bending",
    "dsaConceptTag": "Geometric Turn-Angle Opcodes",
    "summary": "Wierd draws programs as # paths. The pointer follows the track, and the angle of each bend selects an instruction.",
    "dsaTakeaway": "Geometry can be an instruction set. The turn angle is a tiny opcode, and the path itself is the control-flow graph.",
    "cheatSheet": [
      {
        "command": "#",
        "label": "Path cell",
        "description": "Only connected # cells are part of the program.",
        "trySnippet": "##..\n..#.\n.##."
      },
      {
        "command": "0°",
        "label": "Straight",
        "description": "A straight path is a no-op.",
        "trySnippet": "###\n#.#\n###",
        "displaySnippet": "straight"
      },
      {
        "command": "45°",
        "label": "Push 1",
        "description": "Either 45 degree bend pushes 1.",
        "trySnippet": "##..\n..#.\n.##.",
        "displaySnippet": "45 degrees"
      },
      {
        "command": "90° right",
        "label": "ADD",
        "description": "Pop two values and push their sum.",
        "trySnippet": "##..\n..#.\n.##.",
        "displaySnippet": "90 right"
      },
      {
        "command": "90° left",
        "label": "SUB",
        "description": "Pop two values and push the second minus the first.",
        "trySnippet": "##..\n..#.\n.##.",
        "displaySnippet": "90 left"
      },
      {
        "command": "135°",
        "label": "Conditional branch",
        "description": "Pop the top. If it is 0, halt the branch.",
        "trySnippet": "....\n###.\n.#..",
        "displaySnippet": "135 degrees"
      },
      {
        "command": "180°",
        "label": "U-turn output",
        "description": "Print the top value and halt.",
        "trySnippet": ".##.\n...#",
        "displaySnippet": "180 degrees"
      }
    ],
    "examples": [
      {
        "id": "push-add",
        "title": "45° Push & 90° Add (1 + 1)",
        "description": "Two 45 degree bends push 1 twice, then a right turn adds them.",
        "code": "##..\n..#.\n.##."
      },
      {
        "id": "u-turn",
        "title": "180° U-Turn Output",
        "description": "A 45 degree push, then a dead end prints the top value.",
        "code": ".##.\n...#"
      },
      {
        "id": "conditional",
        "title": "135° Conditional Corner",
        "description": "The 135 degree turn pops an empty stack as 0 and halts.",
        "code": "....\n###.\n.#.."
      },
      {
        "id": "loop",
        "title": "Geometric Loop Track",
        "description": "A closed square of # cells repeats until the loop guard detects the cycle.",
        "code": "###\n#.#\n###"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "turtlestack",
    "name": "TurtleStack",
    "category": "esoteric",
    "difficulty": "beginner",
    "dsaConceptTag": "2D Vector Graphics & Stack VM",
    "summary": "TurtleStack is a stack-driven turtle. Numbers are parameters, words move or turn the turtle, and REP repeats a bracketed block.",
    "dsaTakeaway": "A stack supplies arguments to drawing commands, so the same small VM can produce any path. The turtle state is just position, heading, and pen.",
    "cheatSheet": [
      {
        "command": "40",
        "label": "Push a parameter",
        "description": "Numbers go on the parameter stack.",
        "trySnippet": "REP 4 [ 40 FD 90 RT ]",
        "displaySnippet": "40"
      },
      {
        "command": "FD / BK",
        "label": "Move",
        "description": "Move forward or backward by the top number.",
        "trySnippet": "REP 4 [ 40 FD 90 RT ]",
        "displaySnippet": "40 FD"
      },
      {
        "command": "RT / LT",
        "label": "Turn",
        "description": "Turn right or left by the top number of degrees.",
        "trySnippet": "REP 5 [ 50 FD 144 RT ]",
        "displaySnippet": "144 RT"
      },
      {
        "command": "PU / PD",
        "label": "Pen",
        "description": "Lift or lower the pen.",
        "trySnippet": "REP 6 [ 20 FD PU 10 FD PD ]",
        "displaySnippet": "PU ... PD"
      },
      {
        "command": "DUP / ADD",
        "label": "Stack math",
        "description": "Duplicate the top value or add the top two.",
        "trySnippet": "10 REP 8 [ DUP FD 20 RT 10 ADD ]",
        "displaySnippet": "DUP ... ADD"
      },
      {
        "command": "REP n [ ... ]",
        "label": "Repeat",
        "description": "Run the bracketed block n times.",
        "trySnippet": "REP 4 [ 40 FD 90 RT ]",
        "displaySnippet": "REP 4 [ ... ]"
      }
    ],
    "examples": [
      {
        "id": "square",
        "title": "Glowing Square (REP 4)",
        "description": "Four forward-and-right-turn steps close a square.",
        "code": "REP 4 [ 40 FD 90 RT ]"
      },
      {
        "id": "star",
        "title": "5-Pointed Star (144° Turns)",
        "description": "Five long edges at 144 degrees make a star.",
        "code": "REP 5 [ 50 FD 144 RT ]"
      },
      {
        "id": "spiral",
        "title": "Spiral Polygon (ADD Step)",
        "description": "Each pass draws the current step, then adds 10 to it.",
        "code": "10 REP 8 [ DUP FD 20 RT 10 ADD ]"
      },
      {
        "id": "dashed",
        "title": "Dashed Pen-Up Track",
        "description": "The pen lifts for the gap and lowers for the next dash.",
        "code": "REP 6 [ 20 FD PU 10 FD PD ]"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "qtape",
    "name": "Q-Tape",
    "category": "esoteric",
    "difficulty": "intermediate",
    "dsaConceptTag": "Superposition States & Wave Collapse",
    "summary": "Q-Tape is a quantum-inspired bit tape. Cells can be definite or in a 50/50 superposition, and measurement collapses an entangled group.",
    "dsaTakeaway": "Superposition is represented as a shared unknown bit plus per-cell flips. Measuring one member collapses the whole group, which is the key behavior of entanglement.",
    "cheatSheet": [
      {
        "command": "> <",
        "label": "Move the pointer",
        "description": "Select the cell that the next gate acts on.",
        "trySnippet": "H CNOT M > M",
        "displaySnippet": ">"
      },
      {
        "command": "X",
        "label": "Bit flip",
        "description": "Flip a definite bit, or flip the phase of a superposition member.",
        "trySnippet": "H CNOT M > M X M",
        "displaySnippet": "X"
      },
      {
        "command": "H",
        "label": "Hadamard",
        "description": "Put a definite bit into a 50/50 superposition.",
        "trySnippet": "H M",
        "displaySnippet": "H"
      },
      {
        "command": "CNOT",
        "label": "Entangle",
        "description": "Use the current cell as control and the right neighbour as target.",
        "trySnippet": "H CNOT M > M",
        "displaySnippet": "CNOT"
      },
      {
        "command": "M",
        "label": "Measure",
        "description": "Collapse the current cell and any entangled partners.",
        "trySnippet": "H M",
        "displaySnippet": "M"
      },
      {
        "command": "superposition",
        "label": "Split bar",
        "description": "A cell shows both |0⟩ and |1⟩ until it is measured.",
        "trySnippet": "H > H > H > H",
        "displaySnippet": "H > H > H > H"
      },
      {
        "command": "entanglement",
        "label": "Shared group",
        "description": "Cells in the same group share one collapse outcome.",
        "trySnippet": "H CNOT M > M",
        "displaySnippet": "H CNOT"
      }
    ],
    "examples": [
      {
        "id": "coin",
        "title": "Hadamard Coin Flip (H M)",
        "description": "H creates a superposition, then M collapses it deterministically.",
        "code": "H M"
      },
      {
        "id": "bell",
        "title": "Bell State Entanglement (H CNOT)",
        "description": "Measuring the control collapses its partner too.",
        "code": "H CNOT M > M"
      },
      {
        "id": "teleport",
        "title": "Quantum Teleportation Snippet",
        "description": "A stylized H, CNOT, measure, X, measure sequence.",
        "code": "H CNOT M > M X M"
      },
      {
        "id": "register",
        "title": "4-Bit Superposition Register",
        "description": "Four Hadamards put cells 0 to 3 into independent superpositions.",
        "code": "H > H > H > H"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "forth",
    "name": "Forth",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "LIFO Stacks",
    "summary": "Forth is a stack machine: numbers go on a data stack, and words work on the top items. You can also define new words, and DO ... LOOP gives you counted repetition.",
    "dsaTakeaway": "Every Forth expression becomes a short run of pushes and pops. Function calls, expression evaluators, undo history, and depth-first search all lean on that same last-in, first-out discipline.",
    "cheatSheet": [
      {
        "command": "+",
        "label": "Add",
        "description": "Pop two numbers, add them, and push the result.",
        "trySnippet": "3 4 + ."
      },
      {
        "command": "DUP",
        "label": "Duplicate",
        "description": "Copy the top stack item.",
        "trySnippet": "7 DUP * ."
      },
      {
        "command": "SWAP",
        "label": "Swap",
        "description": "Exchange the top two stack items.",
        "trySnippet": "1 2 SWAP . ."
      },
      {
        "command": "OVER",
        "label": "Over",
        "description": "Copy the second item to the top.",
        "trySnippet": "10 20 OVER + . ."
      },
      {
        "command": ".",
        "label": "Print",
        "description": "Pop the top number and write it to the output.",
        "trySnippet": "42 ."
      },
      {
        "command": ": NAME ... ;",
        "label": "Define a word",
        "description": "Compile a new dictionary word from the tokens inside the definition.",
        "trySnippet": ": SQUARE DUP * ; 6 SQUARE ."
      },
      {
        "command": "DO ... LOOP",
        "label": "Counted loop",
        "description": "Start at the top value and repeat until the limit below it is reached.",
        "trySnippet": "5 0 DO I . LOOP"
      },
      {
        "command": "I",
        "label": "Loop index",
        "description": "Push the current DO loop index.",
        "trySnippet": "3 0 DO I . LOOP"
      }
    ],
    "concepts": [
      {
        "id": "two-stacks",
        "title": "Two stacks, two jobs",
        "body": "The data stack carries values between words. The return stack carries loop bookkeeping: DO stores a limit and index, and LOOP updates them. Keeping the two separate is what lets a Forth word use the data stack without losing its place in a loop."
      }
    ],
    "examples": [
      {
        "id": "stack-math",
        "title": "Stack Math",
        "description": "Forth reads left to right: push 3, push 4, add, push 2, multiply, then print. No parentheses are needed.",
        "code": "3 4 + 2 * ."
      },
      {
        "id": "stack-juggling",
        "title": "Stack Juggling (DUP, SWAP, OVER)",
        "description": "DUP copies the top item, SWAP exchanges the top two, and OVER copies the second item. Keep an eye on the tower as each one runs.",
        "code": "10 20 30 SWAP OVER DUP + . . ."
      },
      {
        "id": "square-word",
        "title": "Custom Word (SQUARE)",
        "description": "Define SQUARE once, then call it like any built-in word. The dictionary panel records the new definition.",
        "code": ": SQUARE DUP * ; 7 SQUARE ."
      },
      {
        "id": "countdown-loop",
        "title": "Countdown Loop (DO ... LOOP)",
        "description": "DO starts a counted loop. I is the current index; LOOP increments it until the limit is reached.",
        "code": ": COUNTDOWN 5 0 DO 5 I - . LOOP ; COUNTDOWN"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "assembly",
    "name": "CPU Assembly",
    "category": "low-level",
    "difficulty": "intermediate",
    "featuredRank": 2,
    "dsaConceptTag": "Registers, Memory & Instruction Sets",
    "summary": "CPU Assembly gathers two machine models under one stage: an 8-bit accumulator CPU and a 32-bit RISC-V core. Switch dialects to compare how each one names registers, addresses memory, and controls the program counter.",
    "dsaTakeaway": "Both machines are register machines with a program counter, but they trade simplicity against scale. The accumulator style keeps one central working register, while RISC-V spreads work across many named registers and a pipeline.",
    "cheatSheet": [
      {
        "command": "LDA #n",
        "label": "Load a value",
        "description": "Copy an immediate value into the accumulator.",
        "trySnippet": "LDA #7\nOUTN\nHLT"
      },
      {
        "command": "ADD / SUB",
        "label": "Arithmetic",
        "description": "Add or subtract an immediate value or a memory byte.",
        "trySnippet": "LDA #5\nADD #3\nOUTN\nHLT"
      },
      {
        "command": "STA / LDA addr",
        "label": "Memory round trip",
        "description": "Store the accumulator at an address, then load it back.",
        "trySnippet": "LDA #65\nSTA 128\nLDA 128\nOUT\nHLT"
      },
      {
        "command": "JMP / JZ / JNZ",
        "label": "Control flow",
        "description": "Jump unconditionally or based on the zero flag.",
        "trySnippet": "LDA #3\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT"
      },
      {
        "command": "JC",
        "label": "Carry branch",
        "description": "Jump when the last operation carried or borrowed.",
        "trySnippet": "LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT"
      },
      {
        "command": "OUT / OUTN",
        "label": "Print",
        "description": "Print the accumulator as a character or a decimal number.",
        "trySnippet": "LDA #65\nOUT\nHLT"
      }
    ],
    "concepts": [
      {
        "id": "flags",
        "title": "Reading the flags",
        "body": "Z turns on when a result is zero. N turns on when bit 7 is set. C turns on after a carry or borrow. JZ, JNZ, and JC read those flags to decide where execution goes next."
      }
    ],
    "examples": [
      {
        "id": "add-two",
        "title": "Add Two Numbers",
        "description": "Load 5, add 3, print the result as a number, and halt.",
        "code": "LDA #5\nADD #3\nOUTN\nHLT"
      },
      {
        "id": "countdown",
        "title": "Countdown Loop",
        "description": "The label loop marks the body. SUB sets the zero flag when A reaches 0, so JNZ stops repeating.",
        "code": "LDA #5\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT"
      },
      {
        "id": "memory-round-trip",
        "title": "Memory Round Trip",
        "description": "Store the ASCII code for A at address 128, load it back, then print it as a character.",
        "code": "LDA #65\nSTA 128\nLDA 128\nOUT\nHLT"
      },
      {
        "id": "carry-branch",
        "title": "Carry Branch",
        "description": "255 plus 1 wraps to 0 and turns on carry. JC takes the hit branch, which prints 99.",
        "code": "LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT"
      }
    ],
    "acceptsInput": false,
    "subCartridges": [
      {
        "id": "ves8",
        "name": "VES-8 Assembly",
        "badge": "8-bit",
        "summary": "VES-8 Assembly is a small 8-bit machine with one accumulator, 256 bytes of memory, a program counter, and three flags. Instructions load, store, add, subtract, compare, branch, print, and halt.",
        "dsaTakeaway": "Registers hold the working values, memory holds everything else, and flags turn arithmetic into decisions. That is the core of a CPU.",
        "cheatSheet": [
          {
            "command": "LDA #n",
            "label": "Load a value",
            "description": "Copy an immediate value into the accumulator.",
            "trySnippet": "LDA #7\nOUTN\nHLT"
          },
          {
            "command": "ADD / SUB",
            "label": "Arithmetic",
            "description": "Add or subtract an immediate value or a memory byte.",
            "trySnippet": "LDA #5\nADD #3\nOUTN\nHLT"
          },
          {
            "command": "STA / LDA addr",
            "label": "Memory round trip",
            "description": "Store the accumulator at an address, then load it back.",
            "trySnippet": "LDA #65\nSTA 128\nLDA 128\nOUT\nHLT"
          },
          {
            "command": "JMP / JZ / JNZ",
            "label": "Control flow",
            "description": "Jump unconditionally or based on the zero flag.",
            "trySnippet": "LDA #3\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT"
          },
          {
            "command": "JC",
            "label": "Carry branch",
            "description": "Jump when the last operation carried or borrowed.",
            "trySnippet": "LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT"
          },
          {
            "command": "OUT / OUTN",
            "label": "Print",
            "description": "Print the accumulator as a character or a decimal number.",
            "trySnippet": "LDA #65\nOUT\nHLT"
          }
        ],
        "examples": [
          {
            "id": "add-two",
            "title": "Add Two Numbers",
            "description": "Load 5, add 3, print the result as a number, and halt.",
            "code": "LDA #5\nADD #3\nOUTN\nHLT"
          },
          {
            "id": "countdown",
            "title": "Countdown Loop",
            "description": "The label loop marks the body. SUB sets the zero flag when A reaches 0, so JNZ stops repeating.",
            "code": "LDA #5\nloop:\n  OUTN\n  SUB #1\n  JNZ loop\n  HLT"
          },
          {
            "id": "memory-round-trip",
            "title": "Memory Round Trip",
            "description": "Store the ASCII code for A at address 128, load it back, then print it as a character.",
            "code": "LDA #65\nSTA 128\nLDA 128\nOUT\nHLT"
          },
          {
            "id": "carry-branch",
            "title": "Carry Branch",
            "description": "255 plus 1 wraps to 0 and turns on carry. JC takes the hit branch, which prints 99.",
            "code": "LDA #255\nADD #1\nJC hit\nOUTN\nHLT\nhit:\n  LDA #99\n  OUTN\n  HLT"
          }
        ],
        "concepts": [
          {
            "id": "flags",
            "title": "Reading the flags",
            "body": "Z turns on when a result is zero. N turns on when bit 7 is set. C turns on after a carry or borrow. JZ, JNZ, and JC read those flags to decide where execution goes next."
          }
        ]
      },
      {
        "id": "riscv",
        "name": "RISC-V RV32I",
        "badge": "32-Bit",
        "summary": "This is a small RV32I-style core with 32 registers, word-addressed memory, and a five-stage instruction path. Assembly labels become program-counter targets, and x0 always reads zero.",
        "dsaTakeaway": "Registers are the CPU's fast named slots, memory is the slower indexed store, and branches rewrite the program counter. Pipelining splits one instruction into stages so different instructions can overlap.",
        "cheatSheet": [
          {
            "command": "addi rd, rs1, imm",
            "label": "Add immediate",
            "description": "rd = rs1 + imm.",
            "trySnippet": "addi a0, zero, 5\naddi t0, zero, 3\nadd a0, a0, t0\naddi a1, zero, 0\necall",
            "displaySnippet": "addi a0, zero, 5"
          },
          {
            "command": "add / sub / mul",
            "label": "Register arithmetic",
            "description": "Combine two registers into a destination.",
            "trySnippet": "addi a0, zero, 5\naddi t0, zero, 3\nadd a0, a0, t0\naddi a1, zero, 0\necall",
            "displaySnippet": "add a0, a0, t0"
          },
          {
            "command": "lw / sw",
            "label": "Memory access",
            "description": "Load or store a 32-bit word at offset(base).",
            "trySnippet": "addi t0, zero, 0x100\naddi t1, zero, 42\nsw t1, 0(t0)\nlw a0, 0(t0)\naddi a1, zero, 0\necall",
            "displaySnippet": "sw t1, 0(t0)\nlw a0, 0(t0)"
          },
          {
            "command": "beq / bne / blt",
            "label": "Branches",
            "description": "Compare two registers and maybe jump to a label.",
            "trySnippet": "addi t0, zero, 0\naddi t1, zero, 1\naddi t2, zero, 0\naddi t3, zero, 8\nloop:\nadd a0, t0, t1\nadd t0, zero, t1\nadd t1, zero, a0\naddi t2, t2, 1\nblt t2, t3, loop\naddi a1, zero, 0\necall",
            "displaySnippet": "blt t2, t3, loop"
          },
          {
            "command": "jal / ret",
            "label": "Call and return",
            "description": "jal saves the return index in rd. ret jumps back through ra.",
            "trySnippet": "addi a0, zero, 3\njal ra, square\naddi a1, zero, 0\necall\njal zero, done\nsquare:\nmul a0, a0, a0\nret\ndone:\nnop",
            "displaySnippet": "jal ra, square"
          },
          {
            "command": "x0 / zero",
            "label": "Hardwired zero",
            "description": "Writes to x0 are ignored and reads always return 0.",
            "trySnippet": "addi zero, zero, 99\naddi a0, zero, 7\nadd a0, a0, zero\naddi a1, zero, 0\necall",
            "displaySnippet": "addi zero, zero, 99"
          },
          {
            "command": "ecall",
            "label": "Print",
            "description": "a0 is the value. a1 = 0 prints an integer, a1 = 1 prints a character.",
            "trySnippet": "addi a0, zero, 65\naddi a1, zero, 1\necall",
            "displaySnippet": "addi a0, zero, 65\necall"
          }
        ],
        "examples": [
          {
            "id": "abi-math",
            "title": "ABI Register Math (addi / add)",
            "description": "Load 5 and 3 into registers, add them, and print the result.",
            "code": "addi a0, zero, 5\naddi t0, zero, 3\nadd a0, a0, t0\naddi a1, zero, 0\necall"
          },
          {
            "id": "hardwired-zero",
            "title": "Hardwired Zero (x0) Demo",
            "description": "The write to zero is ignored, so adding zero leaves 7 untouched.",
            "code": "addi zero, zero, 99\naddi a0, zero, 7\nadd a0, a0, zero\naddi a1, zero, 0\necall"
          },
          {
            "id": "fibonacci-loop",
            "title": "Fibonacci Loop (blt)",
            "description": "Iterate eight times, keeping the two previous values in t0 and t1.",
            "code": "addi t0, zero, 0\naddi t1, zero, 1\naddi t2, zero, 0\naddi t3, zero, 8\nloop:\nadd a0, t0, t1\nadd t0, zero, t1\nadd t1, zero, a0\naddi t2, t2, 1\nblt t2, t3, loop\naddi a1, zero, 0\necall"
          },
          {
            "id": "function-call",
            "title": "Function Call & Return (jal / ra)",
            "description": "jal stores the return index in ra. ret jumps back after squaring 3.",
            "code": "addi a0, zero, 3\njal ra, square\naddi a1, zero, 0\necall\njal zero, done\nsquare:\nmul a0, a0, a0\nret\ndone:\nnop"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "subleq",
    "name": "OISC",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Memory Arrays & Program Counters",
    "summary": "OISC is a one-instruction computer family. Subleq subtracts, Addleq adds, and both branch on a non-positive result.",
    "dsaTakeaway": "Code and data share the same array, and a program counter decides what runs next. That is a small version of the fetch, decode, execute cycle inside a CPU.",
    "cheatSheet": [
      {
        "command": "a b c",
        "label": "Subtract and branch",
        "description": "mem[b] = mem[b] - mem[a]. If the result is zero or negative, jump to c.",
        "trySnippet": "6 7 3 7 -1 -1 3 68"
      },
      {
        "command": "b = -1",
        "label": "Output",
        "description": "Print mem[a] as a character. A negative c halts after the print.",
        "trySnippet": "6 -1 -1 0 0 0 72"
      },
      {
        "command": "a = -1",
        "label": "Input",
        "description": "Read one input character into mem[b].",
        "trySnippet": "-1 6 3 6 -1 -1"
      },
      {
        "command": "c < 0",
        "label": "Halt",
        "description": "A negative c stops the machine after the instruction executes.",
        "trySnippet": "6 -1 -1 0 0 0 72"
      },
      {
        "command": "memory",
        "label": "Shared storage",
        "description": "Instructions and data live in the same address space.",
        "trySnippet": "6 7 3 7 -1 -1 -3 62"
      }
    ],
    "concepts": [
      {
        "id": "subtract-everything",
        "title": "Why subtraction is enough",
        "body": "Subleq has no separate add, compare, or jump instruction. Subtracting a negative number adds it, and a result at or below zero doubles as a branch condition. Repeating that one operation is enough to build a computer."
      }
    ],
    "examples": [
      {
        "id": "say-hi",
        "title": "Say Hi",
        "description": "Two output instructions print two data cells. The second instruction has c = -1, so it halts.",
        "code": "6 -1 3 7 -1 -1 72 105"
      },
      {
        "id": "print-a",
        "title": "Print A by Subtraction",
        "description": "68 minus 3 is 65, the ASCII code for A. The next instruction prints that cell.",
        "code": "6 7 3 7 -1 -1 3 68"
      },
      {
        "id": "branch-when-zero",
        "title": "Branch When Zero",
        "description": "5 minus 5 is 0, so the program jumps to c = 6 and prints N instead of P.",
        "code": "12 13 6 14 -1 -1 15 -1 -1 0 0 0 5 5 80 78"
      },
      {
        "id": "subtract-negative",
        "title": "Subtract a Negative",
        "description": "Subtracting -3 from 62 is the same as adding 3. The result is 65, which prints as A.",
        "code": "6 7 3 7 -1 -1 -3 62"
      }
    ],
    "acceptsInput": true,
    "inputHint": "A value of -1 in the a slot reads one character from this buffer.",
    "subCartridges": [
      {
        "id": "subleq",
        "name": "Subleq (Subtract & Branch)",
        "badge": "Classic",
        "summary": "Subleq subtracts mem[a] from mem[b]. A non-positive result branches to c.",
        "dsaTakeaway": "Code and data share the same array, and a program counter decides what runs next. That is a small version of the fetch, decode, execute cycle inside a CPU.",
        "cheatSheet": [
          {
            "command": "a b c",
            "label": "Subtract and branch",
            "description": "mem[b] = mem[b] - mem[a]. If the result is zero or negative, jump to c.",
            "trySnippet": "6 7 3 7 -1 -1 3 68"
          },
          {
            "command": "b = -1",
            "label": "Output",
            "description": "Print mem[a] as a character. A negative c halts after the print.",
            "trySnippet": "6 -1 -1 0 0 0 72"
          },
          {
            "command": "a = -1",
            "label": "Input",
            "description": "Read one input character into mem[b].",
            "trySnippet": "-1 6 3 6 -1 -1"
          },
          {
            "command": "c < 0",
            "label": "Halt",
            "description": "A negative c stops the machine after the instruction executes.",
            "trySnippet": "6 -1 -1 0 0 0 72"
          },
          {
            "command": "memory",
            "label": "Shared storage",
            "description": "Instructions and data live in the same address space.",
            "trySnippet": "6 7 3 7 -1 -1 -3 62"
          }
        ],
        "examples": [
          {
            "id": "say-hi",
            "title": "Say Hi",
            "description": "Two output instructions print two data cells. The second instruction has c = -1, so it halts.",
            "code": "6 -1 3 7 -1 -1 72 105"
          },
          {
            "id": "print-a",
            "title": "Print A by Subtraction",
            "description": "68 minus 3 is 65, the ASCII code for A. The next instruction prints that cell.",
            "code": "6 7 3 7 -1 -1 3 68"
          },
          {
            "id": "branch-when-zero",
            "title": "Branch When Zero",
            "description": "5 minus 5 is 0, so the program jumps to c = 6 and prints N instead of P.",
            "code": "12 13 6 14 -1 -1 15 -1 -1 0 0 0 5 5 80 78"
          },
          {
            "id": "subtract-negative",
            "title": "Subtract a Negative",
            "description": "Subtracting -3 from 62 is the same as adding 3. The result is 65, which prints as A.",
            "code": "6 7 3 7 -1 -1 -3 62"
          }
        ]
      },
      {
        "id": "addleq",
        "name": "Addleq (Add & Branch)",
        "badge": "Add",
        "summary": "Addleq adds mem[a] to mem[b]. A non-positive result branches to c, and negative addresses still handle I/O.",
        "dsaTakeaway": "Changing one arithmetic operation changes the whole machine, but the fetch, decode, branch shape stays the same.",
        "cheatSheet": [
          {
            "command": "a b c",
            "label": "Add and branch",
            "description": "mem[b] = mem[b] + mem[a]. If the result is zero or negative, jump to c.",
            "trySnippet": "6 7 3 7 -1 -1 3 62"
          },
          {
            "command": "b = -1",
            "label": "Output",
            "description": "Print mem[a] as a character. A negative c halts after the print.",
            "trySnippet": "6 -1 -1 0 0 0 72"
          },
          {
            "command": "c < 0",
            "label": "Halt",
            "description": "A negative c stops the machine after the instruction executes.",
            "trySnippet": "6 -1 -1 0 0 0 72"
          },
          {
            "command": "memory",
            "label": "Shared storage",
            "description": "Instructions and data live in the same address space.",
            "trySnippet": "12 13 6 14 -1 -1 15 -1 -1 0 0 0 -5 5 80 78"
          }
        ],
        "examples": [
          {
            "id": "add-print-a",
            "title": "Print A by Addition",
            "description": "62 plus 3 is 65, the ASCII code for A.",
            "code": "6 7 3 7 -1 -1 3 62"
          },
          {
            "id": "add-branch",
            "title": "Branch When Non-Positive",
            "description": "5 plus -5 is 0, so the program jumps to c = 6 and prints N.",
            "code": "12 13 6 14 -1 -1 15 -1 -1 0 0 0 -5 5 80 78"
          },
          {
            "id": "add-output",
            "title": "Add and Output",
            "description": "65 plus 1 prints B.",
            "code": "6 7 3 7 -1 -1 65 1"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "turing",
    "name": "Turing Machines",
    "category": "low-level",
    "difficulty": "beginner",
    "featuredRank": 9,
    "dsaConceptTag": "Finite State Automata",
    "summary": "Turing machines pair an unbounded tape with a finite state table. This family includes a one-tape classic and a two-tape variant with independent read and write heads.",
    "dsaTakeaway": "The transition table is a finite automaton, and the tape gives it memory. That combination is the standard model for what a computer can compute.",
    "cheatSheet": [
      {
        "command": "TAPE:",
        "label": "Initial tape",
        "description": "Symbols placed from cell 0 onward. Use _ for a blank cell.",
        "trySnippet": "TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 0 R qH"
      },
      {
        "command": "START: / HALT:",
        "label": "Initial and halt states",
        "description": "The machine begins in START and stops when it reaches HALT.",
        "trySnippet": "TAPE: 0\nSTART: q0\nHALT: qH\nq0 0 -> 1 S qH"
      },
      {
        "command": "q0 1 -> 0 R q1",
        "label": "A transition",
        "description": "In q0, reading 1: write 0, move right, and enter q1.",
        "trySnippet": "TAPE: 101\nSTART: q0\nHALT: qH\nq0 1 -> 0 R q0\nq0 _ -> _ S qH"
      },
      {
        "command": "L / R / S",
        "label": "Head movement",
        "description": "Move left, move right, or stay on the same cell.",
        "trySnippet": "TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q1\nq1 _ -> _ L q2\nq2 1 -> 1 S qH"
      },
      {
        "command": "_",
        "label": "Blank symbol",
        "description": "A cell that has never been written reads as blank.",
        "trySnippet": "TAPE: 111\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q0\nq0 _ -> _ S qH"
      }
    ],
    "examples": [
      {
        "id": "binary-inverter",
        "title": "Binary Inverter (0 ↔ 1)",
        "description": "The head walks right, flipping every bit, then halts on the first blank.",
        "code": "TAPE: 1011\nSTART: q0\nHALT: qHalt\n\nq0 0 -> 1 R q0\nq0 1 -> 0 R q0\nq0 _ -> _ S qHalt"
      },
      {
        "id": "binary-increment",
        "title": "Binary Increment (+1)",
        "description": "Walk to the end, then carry left: 1011 becomes 1100.",
        "code": "TAPE: 1011\nSTART: qRight\nHALT: qHalt\n\nqRight 0 -> 0 R qRight\nqRight 1 -> 1 R qRight\nqRight _ -> _ L qAdd\nqAdd 1 -> 0 L qAdd\nqAdd 0 -> 1 S qHalt\nqAdd _ -> 1 S qHalt"
      },
      {
        "id": "palindrome",
        "title": "Palindrome Checker",
        "description": "For a 3-cell tape, compare the first and last symbol. Ending in qAccept means palindrome.",
        "code": "TAPE: 101\nSTART: qStart\nHALT: qAccept\n\nqStart 0 -> 0 R qSeek0\nqStart 1 -> 1 R qSeek1\nqSeek0 0 -> 0 R qSeek0\nqSeek0 1 -> 1 R qSeek0\nqSeek0 _ -> _ L qLast0\nqSeek1 0 -> 0 R qSeek1\nqSeek1 1 -> 1 R qSeek1\nqSeek1 _ -> _ L qLast1\nqLast0 0 -> 0 S qAccept\nqLast0 1 -> 1 S qReject\nqLast1 0 -> 0 S qReject\nqLast1 1 -> 1 S qAccept"
      },
      {
        "id": "unary-addition",
        "title": "Unary Addition",
        "description": "Turn the + separator into a 1, then erase one 1 at the end. 111+11 becomes 11111.",
        "code": "TAPE: 111+11\nSTART: qSeekPlus\nHALT: qHalt\n\nqSeekPlus 1 -> 1 R qSeekPlus\nqSeekPlus + -> 1 R qSeekEnd\nqSeekEnd 1 -> 1 R qSeekEnd\nqSeekEnd _ -> _ L qErase\nqErase 1 -> _ S qHalt"
      }
    ],
    "subCartridges": [
      {
        "id": "one-tape",
        "name": "1-Tape Turing Machine",
        "badge": "Classic",
        "summary": "The classic model: one tape, one head, and a transition table of state and symbol.",
        "dsaTakeaway": "The transition table is a finite automaton, and the tape gives it memory. That combination is the standard model for what a computer can compute.",
        "cheatSheet": [
          {
            "command": "TAPE:",
            "label": "Initial tape",
            "description": "Symbols placed from cell 0 onward. Use _ for a blank cell.",
            "trySnippet": "TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 0 R qH"
          },
          {
            "command": "START: / HALT:",
            "label": "Initial and halt states",
            "description": "The machine begins in START and stops when it reaches HALT.",
            "trySnippet": "TAPE: 0\nSTART: q0\nHALT: qH\nq0 0 -> 1 S qH"
          },
          {
            "command": "q0 1 -> 0 R q1",
            "label": "A transition",
            "description": "In q0, reading 1: write 0, move right, and enter q1.",
            "trySnippet": "TAPE: 101\nSTART: q0\nHALT: qH\nq0 1 -> 0 R q0\nq0 _ -> _ S qH"
          },
          {
            "command": "L / R / S",
            "label": "Head movement",
            "description": "Move left, move right, or stay on the same cell.",
            "trySnippet": "TAPE: 1\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q1\nq1 _ -> _ L q2\nq2 1 -> 1 S qH"
          },
          {
            "command": "_",
            "label": "Blank symbol",
            "description": "A cell that has never been written reads as blank.",
            "trySnippet": "TAPE: 111\nSTART: q0\nHALT: qH\nq0 1 -> 1 R q0\nq0 _ -> _ S qH"
          }
        ],
        "examples": [
          {
            "id": "binary-inverter",
            "title": "Binary Inverter (0 ↔ 1)",
            "description": "The head walks right, flipping every bit, then halts on the first blank.",
            "code": "TAPE: 1011\nSTART: q0\nHALT: qHalt\n\nq0 0 -> 1 R q0\nq0 1 -> 0 R q0\nq0 _ -> _ S qHalt"
          },
          {
            "id": "binary-increment",
            "title": "Binary Increment (+1)",
            "description": "Walk to the end, then carry left: 1011 becomes 1100.",
            "code": "TAPE: 1011\nSTART: qRight\nHALT: qHalt\n\nqRight 0 -> 0 R qRight\nqRight 1 -> 1 R qRight\nqRight _ -> _ L qAdd\nqAdd 1 -> 0 L qAdd\nqAdd 0 -> 1 S qHalt\nqAdd _ -> 1 S qHalt"
          },
          {
            "id": "palindrome",
            "title": "Palindrome Checker",
            "description": "For a 3-cell tape, compare the first and last symbol. Ending in qAccept means palindrome.",
            "code": "TAPE: 101\nSTART: qStart\nHALT: qAccept\n\nqStart 0 -> 0 R qSeek0\nqStart 1 -> 1 R qSeek1\nqSeek0 0 -> 0 R qSeek0\nqSeek0 1 -> 1 R qSeek0\nqSeek0 _ -> _ L qLast0\nqSeek1 0 -> 0 R qSeek1\nqSeek1 1 -> 1 R qSeek1\nqSeek1 _ -> _ L qLast1\nqLast0 0 -> 0 S qAccept\nqLast0 1 -> 1 S qReject\nqLast1 0 -> 0 S qReject\nqLast1 1 -> 1 S qAccept"
          },
          {
            "id": "unary-addition",
            "title": "Unary Addition",
            "description": "Turn the + separator into a 1, then erase one 1 at the end. 111+11 becomes 11111.",
            "code": "TAPE: 111+11\nSTART: qSeekPlus\nHALT: qHalt\n\nqSeekPlus 1 -> 1 R qSeekPlus\nqSeekPlus + -> 1 R qSeekEnd\nqSeekEnd 1 -> 1 R qSeekEnd\nqSeekEnd _ -> _ L qErase\nqErase 1 -> _ S qHalt"
          }
        ]
      },
      {
        "id": "two-tape",
        "name": "2-Tape Turing Machine",
        "badge": "2 tapes",
        "summary": "Two tapes, two heads, one finite control. Each rule reads both tapes and may write or move each head independently.",
        "dsaTakeaway": "A k-tape machine is still one finite control with more memory. Extra tapes make algorithms easier to express, but they do not change what is computable.",
        "cheatSheet": [
          {
            "command": "TAPE1: 1011",
            "label": "First tape",
            "description": "Symbols for tape 1, starting at cell 0.",
            "trySnippet": "TAPE1: 1011\nTAPE2: 0000\nSTART: q0\nHALT: qHalt\n\nq0 1 0 -> 1 R 1 R q0\nq0 0 0 -> 0 R 0 R q0\nq0 _ _ -> _ S _ S qHalt"
          },
          {
            "command": "TAPE2: 0000",
            "label": "Second tape",
            "description": "Tape 2 has its own head and its own symbols.",
            "trySnippet": "TAPE1: 1011\nTAPE2: 0000\nSTART: q0\nHALT: qHalt\n\nq0 1 0 -> 1 R 1 R q0\nq0 0 0 -> 0 R 0 R q0\nq0 _ _ -> _ S _ S qHalt"
          },
          {
            "command": "q0 1 0 -> 1 R 0 L q1",
            "label": "Two-tape rule",
            "description": "Read both tapes, write both tapes, move both heads, then enter the next state.",
            "trySnippet": "TAPE1: 101\nTAPE2: 101\nSTART: q0\nHALT: qAccept\n\nq0 0 0 -> 0 R 0 R q0\nq0 1 1 -> 1 R 1 R q0\nq0 _ _ -> _ S _ S qAccept"
          },
          {
            "command": "_",
            "label": "Blank symbol",
            "description": "A missing cell reads as blank on either tape.",
            "trySnippet": "TAPE1: 1\nTAPE2: 1\nSTART: q0\nHALT: qHalt\n\nq0 1 1 -> 1 R 1 R q0\nq0 _ _ -> _ S _ S qHalt"
          },
          {
            "command": "HALT: qAccept",
            "label": "Halt state",
            "description": "Reaching the halt state ends the run. A missing rule also halts.",
            "trySnippet": "TAPE1: 101\nTAPE2: 101\nSTART: q0\nHALT: qAccept\n\nq0 0 0 -> 0 R 0 R q0\nq0 1 1 -> 1 R 1 R q0\nq0 _ _ -> _ S _ S qAccept"
          }
        ],
        "examples": [
          {
            "id": "copy",
            "title": "Copy Tape 1 to Tape 2",
            "description": "Each rule reads tape 1 and writes the same symbol to tape 2 while both heads move right.",
            "code": "TAPE1: 1011\nTAPE2: 0000\nSTART: q0\nHALT: qHalt\n\nq0 1 0 -> 1 R 1 R q0\nq0 0 0 -> 0 R 0 R q0\nq0 _ _ -> _ S _ S qHalt"
          },
          {
            "id": "compare",
            "title": "Compare Two Tapes",
            "description": "Equal symbols keep the machine moving. Both blanks accept.",
            "code": "TAPE1: 101\nTAPE2: 101\nSTART: q0\nHALT: qAccept\n\nq0 0 0 -> 0 R 0 R q0\nq0 1 1 -> 1 R 1 R q0\nq0 _ _ -> _ S _ S qAccept"
          },
          {
            "id": "mismatch",
            "title": "Mismatch Halts",
            "description": "There is no rule for 1 versus 0, so the machine stops in q0 instead of qAccept.",
            "code": "TAPE1: 101\nTAPE2: 100\nSTART: q0\nHALT: qAccept\n\nq0 0 0 -> 0 R 0 R q0\nq0 1 1 -> 1 R 1 R q0\nq0 _ _ -> _ S _ S qAccept"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "minisql",
    "name": "Relational Query",
    "category": "low-level",
    "difficulty": "beginner",
    "featuredRank": 5,
    "dsaConceptTag": "Relational Table Pipelines",
    "summary": "Relational Query runs table pipelines over two in-memory relations. The Mini-SQL dialect uses SELECT syntax, and the algebra dialect uses sigma for selection and pi for projection.",
    "dsaTakeaway": "A query is a pipeline of array operations. Filtering is a predicate, sorting is a comparator, and projection is picking fields from each row.",
    "cheatSheet": [
      {
        "command": "SELECT ... FROM ...",
        "label": "Pick a table",
        "description": "Choose columns from users or orders.",
        "trySnippet": "SELECT * FROM users"
      },
      {
        "command": "WHERE",
        "label": "Filter rows",
        "description": "Keep rows where a column matches a condition.",
        "trySnippet": "SELECT * FROM users WHERE active = 0"
      },
      {
        "command": "ORDER BY",
        "label": "Sort rows",
        "description": "Sort by a column in ascending or descending order.",
        "trySnippet": "SELECT * FROM orders ORDER BY total ASC"
      },
      {
        "command": "LIMIT",
        "label": "Take the first n",
        "description": "Keep only the first n rows after sorting.",
        "trySnippet": "SELECT * FROM orders ORDER BY total DESC LIMIT 2"
      },
      {
        "command": "SELECT cols",
        "label": "Project columns",
        "description": "Keep only the named columns.",
        "trySnippet": "SELECT name, role FROM users"
      }
    ],
    "examples": [
      {
        "id": "filter-active",
        "title": "Filter Active Users",
        "description": "WHERE active = 1 scans each user row and keeps the matches.",
        "code": "SELECT * FROM users WHERE active = 1"
      },
      {
        "id": "top-spenders",
        "title": "Top Spenders (ORDER BY)",
        "description": "Sort the orders table by total, largest first.",
        "code": "SELECT * FROM orders ORDER BY total DESC"
      },
      {
        "id": "limit-top-three",
        "title": "Limit Top 3",
        "description": "Sort by total and keep only the first three rows.",
        "code": "SELECT * FROM orders ORDER BY total DESC LIMIT 3"
      },
      {
        "id": "specific-columns",
        "title": "Select Specific Columns",
        "description": "Filter, sort, and project down to name and city.",
        "code": "SELECT name, city FROM users WHERE active = 1 ORDER BY name ASC"
      }
    ],
    "subCartridges": [
      {
        "id": "sql",
        "name": "Mini-SQL",
        "badge": "SQL",
        "summary": "A SELECT pipeline over users and orders with WHERE, ORDER BY, projection, and LIMIT.",
        "dsaTakeaway": "A query is a pipeline of array operations. Filtering is a predicate, sorting is a comparator, and projection is picking fields from each row.",
        "cheatSheet": [
          {
            "command": "SELECT ... FROM ...",
            "label": "Pick a table",
            "description": "Choose columns from users or orders.",
            "trySnippet": "SELECT * FROM users"
          },
          {
            "command": "WHERE",
            "label": "Filter rows",
            "description": "Keep rows where a column matches a condition.",
            "trySnippet": "SELECT * FROM users WHERE active = 0"
          },
          {
            "command": "ORDER BY",
            "label": "Sort rows",
            "description": "Sort by a column in ascending or descending order.",
            "trySnippet": "SELECT * FROM orders ORDER BY total ASC"
          },
          {
            "command": "LIMIT",
            "label": "Take the first n",
            "description": "Keep only the first n rows after sorting.",
            "trySnippet": "SELECT * FROM orders ORDER BY total DESC LIMIT 2"
          },
          {
            "command": "SELECT cols",
            "label": "Project columns",
            "description": "Keep only the named columns.",
            "trySnippet": "SELECT name, role FROM users"
          }
        ],
        "examples": [
          {
            "id": "filter-active",
            "title": "Filter Active Users",
            "description": "WHERE active = 1 scans each user row and keeps the matches.",
            "code": "SELECT * FROM users WHERE active = 1"
          },
          {
            "id": "top-spenders",
            "title": "Top Spenders (ORDER BY)",
            "description": "Sort the orders table by total, largest first.",
            "code": "SELECT * FROM orders ORDER BY total DESC"
          },
          {
            "id": "limit-top-three",
            "title": "Limit Top 3",
            "description": "Sort by total and keep only the first three rows.",
            "code": "SELECT * FROM orders ORDER BY total DESC LIMIT 3"
          },
          {
            "id": "specific-columns",
            "title": "Select Specific Columns",
            "description": "Filter, sort, and project down to name and city.",
            "code": "SELECT name, city FROM users WHERE active = 1 ORDER BY name ASC"
          }
        ]
      },
      {
        "id": "algebra",
        "name": "Relational Algebra (σ / π)",
        "badge": "Algebra",
        "summary": "Write the pipeline as operators: sigma filters rows, pi chooses columns, and pipes or parentheses compose them.",
        "dsaTakeaway": "Selection and projection are the two fundamental table transforms: a predicate on rows and a map over columns.",
        "cheatSheet": [
          {
            "command": "σ active=1 (users)",
            "label": "Selection",
            "description": "Keep rows that satisfy the predicate.",
            "trySnippet": "σ active=1 (users)",
            "displaySnippet": "σ active=1 (users)"
          },
          {
            "command": "π name,city (users)",
            "label": "Projection",
            "description": "Keep only the named columns.",
            "trySnippet": "π name,city (users)",
            "displaySnippet": "π name,city (users)"
          },
          {
            "command": "π name,city (σ active=1 (users))",
            "label": "Compose",
            "description": "Filter first, then project.",
            "trySnippet": "π name,city (σ active=1 (users))",
            "displaySnippet": "π name,city (σ active=1 (users))"
          },
          {
            "command": "orders | σ total>100 | π id,total",
            "label": "Pipe",
            "description": "The pipe form reads left to right.",
            "trySnippet": "orders | σ total>100 | π id,total",
            "displaySnippet": "orders | σ total>100 | π id,total"
          }
        ],
        "examples": [
          {
            "id": "selection",
            "title": "Selection (σ)",
            "description": "Only active users survive the predicate.",
            "code": "σ active=1 (users)"
          },
          {
            "id": "projection",
            "title": "Projection (π)",
            "description": "Keep the name and city columns.",
            "code": "π name,city (users)"
          },
          {
            "id": "composed",
            "title": "Composed σ then π",
            "description": "Filter active users, then project their names and cities.",
            "code": "π name,city (σ active=1 (users))"
          },
          {
            "id": "piped",
            "title": "Piped Orders",
            "description": "Read orders, filter totals above 100, then project two columns.",
            "code": "orders | σ total>100 | π id,total"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "regex",
    "name": "Regex Engine",
    "category": "low-level",
    "difficulty": "intermediate",
    "featuredRank": 6,
    "dsaConceptTag": "NFA State Graphs & Backtracking",
    "summary": "A regex engine matches a pattern against a string by exploring states and backing out of dead ends. This one compiles the pattern to a small NFA and runs it with a backtracking stack.",
    "dsaTakeaway": "Regular expressions are graphs of choices. Quantifiers create loops, alternation creates branches, and backtracking is depth-first search over the possible matches.",
    "cheatSheet": [
      {
        "command": "a+b",
        "label": "Literal and quantifier",
        "description": "One or more a characters, followed by b.",
        "trySnippet": "a+b",
        "tryInput": "aaab"
      },
      {
        "command": "\\d",
        "label": "Digit class",
        "description": "\\d matches one digit. \\w matches word characters and \\s matches whitespace.",
        "trySnippet": "\\d{2}",
        "tryInput": "42"
      },
      {
        "command": "[A-Z]{2}-\\d{2}",
        "label": "Classes and counts",
        "description": "Character ranges combine with counted repeats.",
        "trySnippet": "[A-Z]{2}-\\d{2}",
        "tryInput": "AB-12"
      },
      {
        "command": "(cat|dog)s?",
        "label": "Alternation",
        "description": "A group can choose between alternatives, and s? makes one character optional.",
        "trySnippet": "(cat|dog)s?",
        "tryInput": "dogs"
      },
      {
        "command": "^a+$",
        "label": "Anchors",
        "description": "^ pins the match to the start and $ pins it to the end.",
        "trySnippet": "^a+$",
        "tryInput": "aaa"
      },
      {
        "command": "a+ab",
        "label": "Backtracking",
        "description": "The greedy a+ gives back characters until the rest of the pattern can match.",
        "trySnippet": "a+ab",
        "tryInput": "aaab"
      }
    ],
    "examples": [
      {
        "id": "literal-quantifier",
        "title": "Literal & Quantifier (a+b)",
        "description": "a+ takes as many a characters as it can, then b must match.",
        "code": "a+b",
        "input": "aaab"
      },
      {
        "id": "backtracking-demo",
        "title": "Backtracking Demo (a+ab)",
        "description": "The first a+ eats all three a characters, then fails on ab. It gives one back, and the rest matches.",
        "code": "a+ab",
        "input": "aaab"
      },
      {
        "id": "alternation",
        "title": "Alternation ((cat|dog)s?)",
        "description": "The group tries cat, then dog, and the optional s can extend either one.",
        "code": "(cat|dog)s?",
        "input": "dogs"
      },
      {
        "id": "simple-code",
        "title": "Simple Code ([A-Z]{2}-\\d{2})",
        "description": "Two capital letters, a dash, and two digits.",
        "code": "[A-Z]{2}-\\d{2}",
        "input": "AB-12"
      }
    ],
    "acceptsInput": true,
    "inputLabel": "Test string",
    "inputPlaceholder": "aaab",
    "inputHint": "The pattern is in the controller. This string is the text it runs against.",
    "defaultInputOpen": true,
    "hasCustomEditor": false
  },
  {
    "id": "lambda",
    "name": "Lambda Calculus",
    "category": "low-level",
    "difficulty": "mind-bending",
    "dsaConceptTag": "AST Trees & Beta-Reduction",
    "summary": "Lambda calculus has only variables, functions, and application. Computation is beta reduction: replace a parameter with its argument inside the function body.",
    "dsaTakeaway": "Expressions form a tree, and reduction rewrites one subtree at a time. Alpha renaming prevents variable capture, the same scope problem compilers solve with unique names.",
    "cheatSheet": [
      {
        "command": "\\x. x",
        "label": "Identity",
        "description": "A lambda binds one name in its body.",
        "trySnippet": "\\x. x"
      },
      {
        "command": "f a",
        "label": "Application",
        "description": "Application is left-associative and written by adjacency.",
        "trySnippet": "(\\x. x) a"
      },
      {
        "command": "(λx. M) N",
        "label": "Beta redex",
        "description": "A lambda applied to an argument can be reduced by substitution.",
        "trySnippet": "(\\x. x) a"
      },
      {
        "command": "α-renaming",
        "label": "Avoid capture",
        "description": "Rename a bound variable when the argument has the same free name.",
        "trySnippet": "(\\x.\\y. x) y"
      },
      {
        "command": "normal order",
        "label": "Reduce the outermost first",
        "description": "The argument is only evaluated when the function body needs it.",
        "trySnippet": "(\\x. y) ((\\z. z z) (\\z. z z))"
      },
      {
        "command": "Church numerals",
        "label": "Encode numbers as functions",
        "description": "A numeral repeats a function n times.",
        "trySnippet": "(\\m.\\n.\\f.\\x. m f (n f x)) (\\f.\\x. f x) (\\f.\\x. f x)"
      }
    ],
    "examples": [
      {
        "id": "identity",
        "title": "Identity Application (\\x. x) a",
        "description": "The identity function returns its argument unchanged.",
        "code": "(\\x. x) a"
      },
      {
        "id": "church-true",
        "title": "Church Boolean TRUE",
        "description": "TRUE chooses its first argument and ignores the second.",
        "code": "(\\x.\\y. x) a b"
      },
      {
        "id": "church-one-plus-one",
        "title": "Church Numeral 1 + 1",
        "description": "PLUS applied to ONE and ONE reduces to the Church numeral for 2.",
        "code": "(\\m.\\n.\\f.\\x. m f (n f x)) (\\f.\\x. f x) (\\f.\\x. f x)"
      },
      {
        "id": "self-application",
        "title": "Self-Application",
        "description": "A function applied to itself, then simplified by normal-order reduction.",
        "code": "(\\x. x x) (\\y. y)"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "jq",
    "name": "jq Stream",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "JSON Tree & Pipe Filters",
    "summary": "jq filters transform JSON through a pipeline. Each stage receives the output of the one before it, and stages like select and map can fan out or filter values.",
    "dsaTakeaway": "Pipelines compose functions over a stream of values. Field access is object lookup, [] is iteration, select is a predicate, and map is a higher-order transform.",
    "cheatSheet": [
      {
        "command": ".foo",
        "label": "Field access",
        "description": "Read a key from an object.",
        "trySnippet": ".team",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".team"
      },
      {
        "command": ".items[]",
        "label": "Iterate an array",
        "description": "Emit each array element as a separate value.",
        "trySnippet": ".items[]",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items[]"
      },
      {
        "command": ".[0:2]",
        "label": "Slice",
        "description": "Keep a range of an array or string.",
        "trySnippet": ".items[0:2]",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items[0:2]"
      },
      {
        "command": "select(...)",
        "label": "Filter",
        "description": "Keep only values where the condition is true.",
        "trySnippet": ".items[] | select(.active)",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items[] | select(.active)"
      },
      {
        "command": "map(...)",
        "label": "Transform",
        "description": "Apply an expression to every array element.",
        "trySnippet": ".items | map(.score)",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items | map(.score)"
      },
      {
        "command": "length",
        "label": "Count",
        "description": "Return the size of an array, object, or string.",
        "trySnippet": ".items | length",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items | length"
      },
      {
        "command": "keys",
        "label": "Keys",
        "description": "List object keys or array indices.",
        "trySnippet": ".meta | keys",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".meta | keys"
      },
      {
        "command": "|",
        "label": "Pipe",
        "description": "Send every output of one stage into the next.",
        "trySnippet": ".items[] | .name",
        "tryInput": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}",
        "displaySnippet": ".items[] | .name"
      }
    ],
    "examples": [
      {
        "id": "nested-names",
        "title": "Extract Nested Names",
        "description": "Iterate the items array and read name from each object.",
        "code": ".items[].name",
        "input": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}"
      },
      {
        "id": "active-items",
        "title": "Filter Active Items (select)",
        "description": "select keeps only the items whose active field is true. The rest are marked as filtered.",
        "code": ".items[] | select(.active)",
        "input": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}"
      },
      {
        "id": "transform-array",
        "title": "Transform Array (map)",
        "description": "map applies .name to every item and collects the results into a new array.",
        "code": ".items | map(.name)",
        "input": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}"
      },
      {
        "id": "count-keys",
        "title": "Count & Keys Summary",
        "description": "keys lists the fields in the meta object.",
        "code": ".meta | keys",
        "input": "{\n  \"team\": \"vesolize\",\n  \"items\": [\n    {\n      \"name\": \"Ada\",\n      \"active\": true,\n      \"score\": 42\n    },\n    {\n      \"name\": \"Grace\",\n      \"active\": false,\n      \"score\": 18\n    },\n    {\n      \"name\": \"Linus\",\n      \"active\": true,\n      \"score\": 27\n    }\n  ],\n  \"meta\": {\n    \"count\": 3,\n    \"tags\": [\n      \"compiler\",\n      \"stack\"\n    ]\n  }\n}"
      }
    ],
    "acceptsInput": true,
    "inputLabel": "JSON input",
    "inputPlaceholder": "{\"items\": [1, 2, 3]}",
    "inputHint": "Edit the JSON document that the filter runs against.",
    "defaultInputOpen": true,
    "hasCustomEditor": false
  },
  {
    "id": "logic",
    "name": "Logic Gate HDL",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Boolean Circuits & Timing",
    "summary": "Logic Gate HDL is a tiny netlist language. You declare inputs, wire gates together, and clock the circuit so signals propagate cycle by cycle.",
    "dsaTakeaway": "Combinational gates settle within a cycle, while DFF holds a value until the next clock. The waveform is a time series of every wire, the same idea as a logic analyzer.",
    "cheatSheet": [
      {
        "command": "INPUT A = 1",
        "label": "Set an input",
        "description": "Give an input one value or a sequence of values across cycles.",
        "trySnippet": "INPUT A = 0,1,0,1\nINPUT B = 0,0,1,1\nCLOCK 4\nS = A XOR B\nC = A AND B",
        "displaySnippet": "INPUT A = 0,1,0,1"
      },
      {
        "command": "S = A XOR B",
        "label": "Wire a gate",
        "description": "AND, OR, XOR, and NOT combine signals.",
        "trySnippet": "INPUT A = 0,1,0,1\nINPUT B = 0,0,1,1\nCLOCK 4\nS = A XOR B\nC = A AND B",
        "displaySnippet": "S = A XOR B"
      },
      {
        "command": "Q = DFF(S)",
        "label": "Store a bit",
        "description": "A D flip-flop outputs its previous value and samples the input on each clock.",
        "trySnippet": "CLOCK 5\nNQ = NOT Q\nQ = DFF(NQ)",
        "displaySnippet": "Q = DFF(NQ)"
      },
      {
        "command": "CLOCK 4",
        "label": "Run cycles",
        "description": "Set how many clock cycles to evaluate.",
        "trySnippet": "CLOCK 5\nNQ = NOT Q\nQ = DFF(NQ)",
        "displaySnippet": "CLOCK 5"
      },
      {
        "command": "NOT",
        "label": "Invert a signal",
        "description": "Turn 0 into 1 and 1 into 0.",
        "trySnippet": "INPUT A = 1,0,1,0\nINPUT B = 0,1,0,1\nINPUT SEL = 0,0,1,1\nCLOCK 4\nNSEL = NOT SEL\nP = A AND NSEL\nQ = B AND SEL\nOUT = P OR Q",
        "displaySnippet": "NSEL = NOT SEL"
      }
    ],
    "examples": [
      {
        "id": "half-adder",
        "title": "Half Adder (Sum & Carry)",
        "description": "XOR gives the sum bit and AND gives the carry for every input pair.",
        "code": "INPUT A = 0,1,0,1\nINPUT B = 0,0,1,1\nCLOCK 4\nS = A XOR B\nC = A AND B"
      },
      {
        "id": "sr-latch",
        "title": "SR Latch / Flip-Flop Memory",
        "description": "S sets the latch, R resets it, and DFF keeps the stored bit for the next cycle.",
        "code": "INPUT S = 0,1,0,0,0,0\nINPUT R = 0,0,0,1,0,0\nCLOCK 6\nNR = NOT R\nKEEP = NR AND Q\nSET = S OR KEEP\nQ = DFF(SET)"
      },
      {
        "id": "mux",
        "title": "2-to-1 Multiplexer",
        "description": "SEL chooses whether A or B reaches OUT.",
        "code": "INPUT A = 1,0,1,0\nINPUT B = 0,1,0,1\nINPUT SEL = 0,0,1,1\nCLOCK 4\nNSEL = NOT SEL\nP = A AND NSEL\nQ = B AND SEL\nOUT = P OR Q"
      },
      {
        "id": "clock-counter",
        "title": "4-Step Clock Counter",
        "description": "A DFF fed by its own inverse toggles once per clock, producing 0, 1, 0, 1, 0.",
        "code": "CLOCK 5\nNQ = NOT Q\nQ = DFF(NQ)"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "cache",
    "name": "L1 Cache Simulator",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Memory Hierarchy & LRU Eviction",
    "summary": "An L1 cache keeps recently used memory blocks close to the CPU. Each address splits into a tag, a set index, and a block offset, and a set-associative lookup decides hit or miss.",
    "dsaTakeaway": "Caches trade a small fast array for a large slow memory. LRU eviction is a policy choice, and locality determines whether that policy actually pays off.",
    "cheatSheet": [
      {
        "command": "CACHE 4 2 4",
        "label": "Geometry",
        "description": "4 sets, 2 ways per set, and 4-byte blocks. Defaults if omitted.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x00\nREAD 0x01\nREAD 0x02\nREAD 0x03",
        "displaySnippet": "CACHE 4 2 4"
      },
      {
        "command": "READ 0x00",
        "label": "Read an address",
        "description": "Look up an address and update recency.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x00\nREAD 0x01\nREAD 0x02\nREAD 0x03",
        "displaySnippet": "READ 0x00"
      },
      {
        "command": "WRITE 0x04",
        "label": "Write an address",
        "description": "A hit marks the line dirty. A miss fetches the block first.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x04\nWRITE 0x04\nREAD 0x04",
        "displaySnippet": "READ 0x04\nWRITE 0x04"
      },
      {
        "command": "tag | set | offset",
        "label": "Address split",
        "description": "The offset picks a byte in the block, the set picks a row, and the tag identifies the block.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x00\nREAD 0x10\nREAD 0x20\nREAD 0x00",
        "displaySnippet": "0x10 = tag 0, set 0, offset 0"
      },
      {
        "command": "LRU",
        "label": "Least recently used",
        "description": "When a set is full, the line with the oldest access age is evicted.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x00\nREAD 0x10\nREAD 0x20\nREAD 0x00",
        "displaySnippet": "three blocks fighting over two ways"
      },
      {
        "command": "hit rate",
        "label": "Measure locality",
        "description": "Hits divided by accesses. Repeated and nearby addresses raise it.",
        "trySnippet": "CACHE 4 2 4\nREAD 0x08\nREAD 0x08\nREAD 0x08\nREAD 0x08",
        "displaySnippet": "READ 0x08 four times"
      }
    ],
    "examples": [
      {
        "id": "spatial-locality",
        "title": "Spatial Locality (0x00..0x03)",
        "description": "Four nearby bytes share one block, so only the first access misses.",
        "code": "CACHE 4 2 4\nREAD 0x00\nREAD 0x01\nREAD 0x02\nREAD 0x03"
      },
      {
        "id": "temporal-locality",
        "title": "Temporal Locality Loop",
        "description": "The same address is read four times after the first miss.",
        "code": "CACHE 4 2 4\nREAD 0x08\nREAD 0x08\nREAD 0x08\nREAD 0x08"
      },
      {
        "id": "conflict-lru",
        "title": "Conflict Miss & LRU Eviction",
        "description": "Three blocks map to the same set. The oldest line is evicted.",
        "code": "CACHE 4 2 4\nREAD 0x00\nREAD 0x10\nREAD 0x20\nREAD 0x00"
      },
      {
        "id": "thrashing",
        "title": "Thrashing Demo",
        "description": "Three addresses fight for two ways, so almost every access evicts the next one.",
        "code": "CACHE 4 2 4\nREAD 0x00\nREAD 0x10\nREAD 0x20\nREAD 0x00\nREAD 0x10\nREAD 0x20"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "parser",
    "name": "Lexer & Pratt Parser",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Tokenization & AST Trees",
    "summary": "This cartridge lexes an expression into typed tokens, then builds an AST with operator precedence. You see the token ribbon, the two parse stacks, and the tree as they form.",
    "dsaTakeaway": "Lexing turns characters into tokens, and precedence parsing turns tokens into a tree. Binding power decides which operator grabs its operands first, which is the core of expression compilers.",
    "cheatSheet": [
      {
        "command": "NUMBER",
        "label": "A number token",
        "description": "A run of digits becomes one NUMBER token.",
        "trySnippet": "3 + 4 * 2",
        "displaySnippet": "3 + 4 * 2"
      },
      {
        "command": "+ - * /",
        "label": "Arithmetic operators",
        "description": "Multiplication binds tighter than addition.",
        "trySnippet": "3 + 4 * 2",
        "displaySnippet": "3 + 4 * 2"
      },
      {
        "command": "^",
        "label": "Power",
        "description": "Power is right-associative and binds tighter than multiplication.",
        "trySnippet": "-2 ^ 3 + 5",
        "displaySnippet": "-2 ^ 3 + 5"
      },
      {
        "command": "( )",
        "label": "Grouping",
        "description": "Parentheses raise the binding power of everything inside.",
        "trySnippet": "(3 + 4) * 2",
        "displaySnippet": "(3 + 4) * 2"
      },
      {
        "command": "&& || !",
        "label": "Boolean operators",
        "description": "Not binds tightest, then and, then or.",
        "trySnippet": "a && b || !c",
        "displaySnippet": "a && b || !c"
      },
      {
        "command": "== != < >",
        "label": "Comparisons",
        "description": "Comparisons sit between boolean and arithmetic operators.",
        "trySnippet": "3 + 4 == 7",
        "displaySnippet": "3 + 4 == 7"
      }
    ],
    "examples": [
      {
        "id": "precedence",
        "title": "Operator Precedence (3 + 4 * 2)",
        "description": "The star reduces before the plus, so the tree groups 4 * 2 first.",
        "code": "3 + 4 * 2"
      },
      {
        "id": "parentheses",
        "title": "Parentheses Override ((3 + 4) * 2)",
        "description": "The grouped plus reduces first, then multiplies the result by 2.",
        "code": "(3 + 4) * 2"
      },
      {
        "id": "power-unary",
        "title": "Nested Power & Unary (-2 ^ 3 + 5)",
        "description": "Unary minus, power, and plus compete through binding power.",
        "code": "-2 ^ 3 + 5"
      },
      {
        "id": "boolean",
        "title": "Boolean Logic (a && b || !c)",
        "description": "Not binds first, then and, then or. Identifiers remain symbolic.",
        "code": "a && b || !c"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "vmem",
    "name": "Virtual Memory & TLB",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Page Tables, TLB & Page Faults",
    "summary": "A 12-bit virtual address is split into a 4-bit VPN and an 8-bit offset. A 2-entry TLB and a 16-entry page table map virtual pages into 4 physical frames, with disk swap when a frame is evicted.",
    "dsaTakeaway": "Virtual memory is an indirection table plus a cache for that table. The TLB speeds up the common lookup, the page table holds the full mapping, and LRU decides which frame to evict.",
    "cheatSheet": [
      {
        "command": "ACCESS 0x2A4",
        "label": "Read an address",
        "description": "Look up a 12-bit virtual address.",
        "trySnippet": "ACCESS 0x2A4\nACCESS 0x2A4\nACCESS 0x2A4",
        "displaySnippet": "ACCESS 0x2A4"
      },
      {
        "command": "WRITE 0x510",
        "label": "Write an address",
        "description": "A write marks the page dirty.",
        "trySnippet": "WRITE 0x000\nWRITE 0x100\nWRITE 0x200\nWRITE 0x300\nWRITE 0x400",
        "displaySnippet": "WRITE 0x000"
      },
      {
        "command": "VPN | offset",
        "label": "Address split",
        "description": "The top 4 bits choose a virtual page, and the low 8 bits choose a byte in it.",
        "trySnippet": "ACCESS 0x2A4\nACCESS 0x2A4\nACCESS 0x2A4",
        "displaySnippet": "0x2A4 = VPN 2, offset 0xA4"
      },
      {
        "command": "TLB",
        "label": "Translation cache",
        "description": "Two recent VPN-to-frame mappings.",
        "trySnippet": "ACCESS 0x2A4\nACCESS 0x2A4\nACCESS 0x2A4",
        "displaySnippet": "two entries"
      },
      {
        "command": "page table",
        "label": "Full mapping",
        "description": "Sixteen entries, one per virtual page. Invalid entries fault.",
        "trySnippet": "ACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400",
        "displaySnippet": "16 entries"
      },
      {
        "command": "page fault",
        "label": "Load or swap",
        "description": "A missing page is loaded into a free frame or swapped in from disk.",
        "trySnippet": "ACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400",
        "displaySnippet": "fill all four frames"
      },
      {
        "command": "LRU",
        "label": "Eviction policy",
        "description": "The least recently used frame is evicted when memory is full.",
        "trySnippet": "ACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400\nACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400",
        "displaySnippet": "five pages, four frames"
      }
    ],
    "examples": [
      {
        "id": "tlb-hit-miss",
        "title": "TLB Hit vs. Miss",
        "description": "The first access faults and fills the TLB. The next two are TLB hits.",
        "code": "ACCESS 0x2A4\nACCESS 0x2A4\nACCESS 0x2A4"
      },
      {
        "id": "page-fault-swap",
        "title": "Page Fault & Disk Swap",
        "description": "Four pages fill RAM, then the fifth evicts the LRU page to disk.",
        "code": "ACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400"
      },
      {
        "id": "thrashing",
        "title": "4-Frame Thrashing Demo",
        "description": "Five pages cycle through four frames, causing a fault almost every time.",
        "code": "ACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400\nACCESS 0x000\nACCESS 0x100\nACCESS 0x200\nACCESS 0x300\nACCESS 0x400"
      },
      {
        "id": "dirty-writes",
        "title": "Dirty Bit Write Tracking",
        "description": "Every write marks its page dirty. The first eviction sends a dirty page to disk.",
        "code": "WRITE 0x000\nWRITE 0x100\nWRITE 0x200\nWRITE 0x300\nWRITE 0x400"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "gc",
    "name": "Mark-and-Sweep GC",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "Reachability Graphs & Heap GC",
    "summary": "A garbage collector finds objects that can still be reached from roots and reclaims the rest. Mark-and-sweep does it in two passes: walk the graph, then free unmarked nodes.",
    "dsaTakeaway": "Reachability is a graph search from roots, and cycles are not automatically garbage. An object survives only if some root can reach it, which is why dropping roots matters more than counting references.",
    "cheatSheet": [
      {
        "command": "ROOT r1 = ALLOC(\"User\")",
        "label": "Allocate a root",
        "description": "Create an object and put it in the root set.",
        "trySnippet": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nGC",
        "displaySnippet": "ROOT r1 = ALLOC(\"User\")"
      },
      {
        "command": "n2 = ALLOC(\"Session\")",
        "label": "Allocate an object",
        "description": "Create an object with a handle, but no root.",
        "trySnippet": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nGC",
        "displaySnippet": "n2 = ALLOC(\"Session\")"
      },
      {
        "command": "LINK r1 -> n2",
        "label": "Add a pointer",
        "description": "Make one heap object point at another.",
        "trySnippet": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nn3 = ALLOC(\"Token\")\nLINK r1 -> n2\nLINK n2 -> n3\nGC",
        "displaySnippet": "LINK r1 -> n2"
      },
      {
        "command": "UNLINK r1 -> n2",
        "label": "Remove a pointer",
        "description": "Delete an edge from the heap graph.",
        "trySnippet": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nLINK r1 -> n2\nUNLINK r1 -> n2\nGC",
        "displaySnippet": "UNLINK r1 -> n2"
      },
      {
        "command": "DROP ROOT r1",
        "label": "Drop a root",
        "description": "Remove a root from the root set.",
        "trySnippet": "ROOT r1 = ALLOC(\"Old\")\nn2 = ALLOC(\"New\")\nDROP ROOT r1\nROOT r1 = ALLOC(\"Replacement\")\nLINK r1 -> n2\nGC",
        "displaySnippet": "DROP ROOT r1"
      },
      {
        "command": "GC",
        "label": "Collect",
        "description": "Run the mark phase, then the sweep phase.",
        "trySnippet": "n1 = ALLOC(\"A\")\nn2 = ALLOC(\"B\")\nLINK n1 -> n2\nLINK n2 -> n1\nGC",
        "displaySnippet": "GC"
      }
    ],
    "examples": [
      {
        "id": "orphan",
        "title": "Basic Orphan Collection",
        "description": "n2 has a handle but no root, so the collector reclaims it.",
        "code": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nGC"
      },
      {
        "id": "chain",
        "title": "Transitive Reachability Chain",
        "description": "r1 reaches n2, and n2 reaches n3. All three survive.",
        "code": "ROOT r1 = ALLOC(\"User\")\nn2 = ALLOC(\"Session\")\nn3 = ALLOC(\"Token\")\nLINK r1 -> n2\nLINK n2 -> n3\nGC"
      },
      {
        "id": "cycle",
        "title": "Cyclic Reference Island (Collected!)",
        "description": "n1 and n2 point at each other, but no root reaches them. The whole cycle is garbage.",
        "code": "n1 = ALLOC(\"A\")\nn2 = ALLOC(\"B\")\nLINK n1 -> n2\nLINK n2 -> n1\nGC"
      },
      {
        "id": "reassign",
        "title": "Root Reassignment",
        "description": "r1 moves to a replacement object. The old object loses its root and is collected.",
        "code": "ROOT r1 = ALLOC(\"Old\")\nn2 = ALLOC(\"New\")\nDROP ROOT r1\nROOT r1 = ALLOC(\"Replacement\")\nLINK r1 -> n2\nGC"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "tcp",
    "name": "TCP State Machine",
    "category": "low-level",
    "difficulty": "beginner",
    "featuredRank": 11,
    "dsaConceptTag": "Network Automata & Handshakes",
    "summary": "TCP is a two-sided state machine connected by packets. Each event moves the client or server state and puts a packet on the wire.",
    "dsaTakeaway": "Handshakes, teardown, and retransmission are all state transitions driven by messages. Modeling both endpoints as automata makes loss and timing visible.",
    "cheatSheet": [
      {
        "command": "CLIENT CONNECT",
        "label": "Send SYN",
        "description": "The client leaves CLOSED and enters SYN_SENT.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nSEND \"HELLO\"",
        "displaySnippet": "CLIENT CONNECT"
      },
      {
        "command": "SERVER ACCEPT",
        "label": "Send SYN-ACK",
        "description": "A listening server acknowledges the SYN and enters SYN_RCVD.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nSEND \"HELLO\"",
        "displaySnippet": "SERVER ACCEPT"
      },
      {
        "command": "CLIENT ACK",
        "label": "Finish the handshake",
        "description": "Both sides move to ESTABLISHED.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nSEND \"HELLO\"",
        "displaySnippet": "CLIENT ACK"
      },
      {
        "command": "SEND \"HELLO\"",
        "label": "Send data",
        "description": "A data packet crosses the wire once both sides are established.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nSEND \"HELLO\"",
        "displaySnippet": "SEND \"HELLO\""
      },
      {
        "command": "DROP NEXT",
        "label": "Lose a packet",
        "description": "The next packet is dropped, then retransmitted after a timeout.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nDROP NEXT\nCLIENT ACK\nSEND \"RETRY\"",
        "displaySnippet": "DROP NEXT"
      },
      {
        "command": "CLIENT CLOSE",
        "label": "Send FIN",
        "description": "The client enters FIN_WAIT_1 and the server enters CLOSE_WAIT.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nCLIENT CLOSE\nSERVER CLOSE\nCLIENT ACK",
        "displaySnippet": "CLIENT CLOSE"
      },
      {
        "command": "SERVER CLOSE",
        "label": "Server FIN",
        "description": "The server enters LAST_ACK and the client enters TIME_WAIT.",
        "trySnippet": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nCLIENT CLOSE\nSERVER CLOSE\nCLIENT ACK",
        "displaySnippet": "SERVER CLOSE"
      },
      {
        "command": "SERVER REFUSE",
        "label": "Send RST",
        "description": "A refusal resets the connection and returns the client to CLOSED.",
        "trySnippet": "CLIENT CONNECT\nSERVER REFUSE",
        "displaySnippet": "SERVER REFUSE"
      }
    ],
    "examples": [
      {
        "id": "handshake-data",
        "title": "3-Way Handshake & Data",
        "description": "SYN, SYN-ACK, ACK, then a data packet.",
        "code": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nSEND \"HELLO\""
      },
      {
        "id": "teardown",
        "title": "Graceful 4-Way Teardown",
        "description": "FIN from the client, FIN from the server, then the final ACK.",
        "code": "CLIENT CONNECT\nSERVER ACCEPT\nCLIENT ACK\nCLIENT CLOSE\nSERVER CLOSE\nCLIENT ACK"
      },
      {
        "id": "packet-loss",
        "title": "Simulated Packet Loss & Retransmit",
        "description": "DROP NEXT makes the ACK vanish, then the timeout retry sends it again.",
        "code": "CLIENT CONNECT\nSERVER ACCEPT\nDROP NEXT\nCLIENT ACK\nSEND \"RETRY\""
      },
      {
        "id": "refused",
        "title": "Connection Refused (RST)",
        "description": "The server refuses with RST, so the client returns to CLOSED.",
        "code": "CLIENT CONNECT\nSERVER REFUSE"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "gpu",
    "name": "GPU SIMT Warp",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "SIMT Parallelism & Branch Divergence",
    "summary": "A GPU warp runs the same instruction across many lanes. Each lane has its own registers and thread ID, while a mask decides which lanes are active.",
    "dsaTakeaway": "SIMT executes one instruction for a group of threads. When a branch splits the warp, both sides run serially under different masks, which is why divergence costs time.",
    "cheatSheet": [
      {
        "command": "MOV R0, TID",
        "label": "Move a value",
        "description": "Copy TID or another register into R0 or R1.",
        "trySnippet": "MOV R0, TID\nMUL R0, 2\nSTORE [TID], R0",
        "displaySnippet": "MOV R0, TID"
      },
      {
        "command": "ADD / MUL",
        "label": "Lane arithmetic",
        "description": "Every active lane runs the same arithmetic instruction.",
        "trySnippet": "MOV R0, TID\nMUL R0, 2\nSTORE [TID], R0",
        "displaySnippet": "MUL R0, 2"
      },
      {
        "command": "IF_LT R0, 4",
        "label": "Split the warp",
        "description": "Active lanes that pass run THEN. The rest run ELSE.",
        "trySnippet": "MOV R0, TID\nIF_LT TID, 4\n  ADD R0, 10\nELSE\n  ADD R0, 20\nENDIF\nSTORE [TID], R0",
        "displaySnippet": "IF_LT TID, 4"
      },
      {
        "command": "ELSE / ENDIF",
        "label": "Flip and reconverge",
        "description": "ELSE flips the mask, and ENDIF restores the parent mask.",
        "trySnippet": "MOV R0, TID\nIF_LT TID, 4\n  ADD R0, 10\nELSE\n  ADD R0, 20\nENDIF\nSTORE [TID], R0",
        "displaySnippet": "ELSE ... ENDIF"
      },
      {
        "command": "STORE [TID], R0",
        "label": "Scatter to memory",
        "description": "Each active lane writes its own value.",
        "trySnippet": "MOV R0, TID\nMOV R1, 5\nMUL R0, R1\nSTORE [TID], R0",
        "displaySnippet": "STORE [TID], R0"
      },
      {
        "command": "execMask",
        "label": "Who is active",
        "description": "The LED under each lane is 1 when active and 0 when masked.",
        "trySnippet": "MOV R0, TID\nIF_LT TID, 4\n  ADD R0, 10\nELSE\n  ADD R0, 20\nENDIF\nSTORE [TID], R0",
        "displaySnippet": "8 lanes, split mask"
      }
    ],
    "examples": [
      {
        "id": "array-doubling",
        "title": "Parallel Array Doubling (TID * 2)",
        "description": "All eight lanes multiply their thread ID by 2 and store the result.",
        "code": "MOV R0, TID\nMUL R0, 2\nSTORE [TID], R0"
      },
      {
        "id": "warp-divergence",
        "title": "Warp Divergence Demo (IF_LT TID, 4)",
        "description": "Lanes 0 to 3 take THEN, lanes 4 to 7 take ELSE, and the mask flips between them.",
        "code": "MOV R0, TID\nIF_LT TID, 4\n  ADD R0, 10\nELSE\n  ADD R0, 20\nENDIF\nSTORE [TID], R0"
      },
      {
        "id": "memory-scatter",
        "title": "Thread-ID Memory Scatter",
        "description": "Each lane multiplies its TID by 5 and writes to its own memory address.",
        "code": "MOV R0, TID\nMOV R1, 5\nMUL R0, R1\nSTORE [TID], R0"
      },
      {
        "id": "threshold-clamping",
        "title": "Threshold Clamping",
        "description": "Values below 10 clamp to 10. The rest clamp to 20.",
        "code": "MOV R0, TID\nMUL R0, 3\nIF_LT R0, 10\n  MOV R0, 10\nELSE\n  MOV R0, 20\nENDIF\nSTORE [TID], R0"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "raft",
    "name": "Raft Consensus",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Distributed Consensus & State Replication",
    "summary": "Raft keeps a cluster of replicas agreeing on an ordered log. A leader replicates entries, a majority commits them, and elections replace a leader that stops responding.",
    "dsaTakeaway": "Consensus is majority voting plus replicated state. Terms order elections, and a partitioned old leader can keep thinking it is leader until it rejoins and sees a higher term.",
    "cheatSheet": [
      {
        "command": "TIMEOUT N0",
        "label": "Start an election",
        "description": "A follower becomes a Candidate, bumps the term, and requests votes.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES",
        "displaySnippet": "TIMEOUT N0"
      },
      {
        "command": "GRANT_VOTES",
        "label": "Collect votes",
        "description": "A candidate with 3 of 5 votes becomes Leader.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES",
        "displaySnippet": "GRANT_VOTES"
      },
      {
        "command": "CLIENT_APPEND \"SET X=5\"",
        "label": "Replicate an entry",
        "description": "The leader appends to its log and sends AppendEntries.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES\nCLIENT_APPEND \"SET X=5\"\nCLIENT_APPEND \"SET Y=9\"",
        "displaySnippet": "CLIENT_APPEND \"SET X=5\""
      },
      {
        "command": "majority",
        "label": "Commit on 3/5",
        "description": "An entry commits after a majority stores it.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES\nCLIENT_APPEND \"SET X=5\"\nCLIENT_APPEND \"SET Y=9\"",
        "displaySnippet": "replicated to 3 of 5"
      },
      {
        "command": "PARTITION N0",
        "label": "Isolate a node",
        "description": "A partitioned leader can no longer reach a majority.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES\nPARTITION N0\nTIMEOUT N2\nGRANT_VOTES\nCLIENT_APPEND \"NEW=1\"",
        "displaySnippet": "PARTITION N0"
      },
      {
        "command": "term",
        "label": "Ordering elections",
        "description": "Every election uses a higher term. Lower-term leaders step down.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES\nPARTITION N0\nTIMEOUT N2\nGRANT_VOTES\nHEAL N0\nCLIENT_APPEND \"SYNC=1\"",
        "displaySnippet": "term 1 then term 2"
      },
      {
        "command": "HEAL N0",
        "label": "Rejoin",
        "description": "A stale leader rejoins, sees a higher term, and becomes a follower.",
        "trySnippet": "TIMEOUT N0\nGRANT_VOTES\nPARTITION N0\nTIMEOUT N2\nGRANT_VOTES\nHEAL N0\nCLIENT_APPEND \"SYNC=1\"",
        "displaySnippet": "HEAL N0"
      }
    ],
    "examples": [
      {
        "id": "election",
        "title": "Leader Election (Term 1)",
        "description": "N0 times out, becomes Candidate, and wins 5 votes.",
        "code": "TIMEOUT N0\nGRANT_VOTES"
      },
      {
        "id": "commit",
        "title": "Majority Log Commit (3/5)",
        "description": "Two client entries replicate to all five nodes and commit.",
        "code": "TIMEOUT N0\nGRANT_VOTES\nCLIENT_APPEND \"SET X=5\"\nCLIENT_APPEND \"SET Y=9\""
      },
      {
        "id": "split-brain",
        "title": "Split-Brain Partition & Re-Election",
        "description": "N0 is isolated as a stale leader. N2 wins a new term and commits without it.",
        "code": "TIMEOUT N0\nGRANT_VOTES\nPARTITION N0\nTIMEOUT N2\nGRANT_VOTES\nCLIENT_APPEND \"NEW=1\""
      },
      {
        "id": "stale-leader",
        "title": "Stale Leader Step-Down",
        "description": "After healing, N0 sees a higher term, steps down, and catches up.",
        "code": "TIMEOUT N0\nGRANT_VOTES\nPARTITION N0\nTIMEOUT N2\nGRANT_VOTES\nHEAL N0\nCLIENT_APPEND \"SYNC=1\""
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "bloom",
    "name": "Bloom Filter",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "Probabilistic Hashing & Bit Arrays",
    "summary": "A Bloom filter is a bit array plus several hash functions. Adding a key sets its hash bits, and checking a key asks whether every one of its bits is already set.",
    "dsaTakeaway": "The filter can say definitely not present, or probably present. False positives are possible because different keys can share the same bits, but false negatives are not.",
    "cheatSheet": [
      {
        "command": "ADD \"cat\"",
        "label": "Insert a key",
        "description": "Set all three hash bits for the key.",
        "trySnippet": "ADD \"cat\"\nCHECK \"cat\"",
        "displaySnippet": "ADD \"cat\""
      },
      {
        "command": "CHECK \"cat\"",
        "label": "True positive",
        "description": "Every bit is set and the key was added.",
        "trySnippet": "ADD \"cat\"\nCHECK \"cat\"",
        "displaySnippet": "CHECK \"cat\""
      },
      {
        "command": "CHECK \"bird\"",
        "label": "Definite negative",
        "description": "At least one bit is zero, so the key is definitely absent.",
        "trySnippet": "ADD \"cat\"\nCHECK \"bird\"",
        "displaySnippet": "CHECK \"bird\""
      },
      {
        "command": "H1 H2 H3",
        "label": "Three hash functions",
        "description": "The same key maps to three bit indices.",
        "trySnippet": "ADD \"cat\"\nADD \"dog\"\nCHECK \"fox\"",
        "displaySnippet": "H1, H2, H3"
      },
      {
        "command": "false positive",
        "label": "A crafted collision",
        "description": "All bits are set by other keys, so the filter says probably present.",
        "trySnippet": "ADD \"cat\"\nADD \"dog\"\nCHECK \"fox\"",
        "displaySnippet": "CHECK \"fox\""
      },
      {
        "command": "fill ratio",
        "label": "Saturation",
        "description": "As more bits turn on, false positives become more likely.",
        "trySnippet": "ADD \"cat\"\nADD \"dog\"\nADD \"fox\"\nADD \"bird\"\nADD \"ant\"\nADD \"bee\"\nADD \"cow\"\nADD \"owl\"\nCHECK \"gnu\"",
        "displaySnippet": "8 inserts, then CHECK \"gnu\""
      }
    ],
    "concepts": [
      {
        "id": "hash-recipes",
        "title": "The three hash recipes",
        "body": "Each hash sums character codes times a repeating coefficient, then takes mod 16. H1 uses 18, 21, 28. H2 uses 20, 20, 3. H3 uses 9, 7, 30. Those constants make \"fox\" point only at bits already set by \"cat\" and \"dog\", even though fox was never added."
      }
    ],
    "examples": [
      {
        "id": "true-positive",
        "title": "Insert & True Positive",
        "description": "Adding cat sets its three bits, so checking cat finds all of them.",
        "code": "ADD \"cat\"\nCHECK \"cat\""
      },
      {
        "id": "definite-negative",
        "title": "Definite Negative (0 Bit Miss)",
        "description": "Bird shares one bit with cat but misses another, so it is definitely absent.",
        "code": "ADD \"cat\"\nCHECK \"bird\""
      },
      {
        "id": "false-positive",
        "title": "False Positive Collision Demo",
        "description": "Fox was never added, but cat and dog already set all three of its bits.",
        "code": "ADD \"cat\"\nADD \"dog\"\nCHECK \"fox\""
      },
      {
        "id": "saturation",
        "title": "Filter Saturation (>70% Full)",
        "description": "Eight keys fill 14 of 16 bits, and checking gnu now returns a false positive.",
        "code": "ADD \"cat\"\nADD \"dog\"\nADD \"fox\"\nADD \"bird\"\nADD \"ant\"\nADD \"bee\"\nADD \"cow\"\nADD \"owl\"\nCHECK \"gnu\""
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "chip8",
    "name": "CHIP-8 Fantasy Console",
    "category": "low-level",
    "difficulty": "intermediate",
    "featuredRank": 4,
    "dsaConceptTag": "Retro VM & 64×32 Framebuffer",
    "summary": "CHIP-8 is a tiny 8-bit virtual console with 16 registers, an index register, and a 64 by 32 monochrome display. Opcodes are 16-bit hex words, and sprites are XORed onto the framebuffer.",
    "dsaTakeaway": "The VM is a fetch-decode-execute loop over a register file and a framebuffer. XOR drawing gives collision detection for free, the same trick used by many sprite engines.",
    "cheatSheet": [
      {
        "command": "6XNN",
        "label": "Load a byte",
        "description": "Set VX to NN.",
        "trySnippet": "6005\n6103\n8014\n3008\n60FF\n00FD",
        "displaySnippet": "6005"
      },
      {
        "command": "7XNN",
        "label": "Add a byte",
        "description": "Add NN to VX without touching VF.",
        "trySnippet": "6005\n6103\n8014\n3008\n60FF\n00FD",
        "displaySnippet": "7003"
      },
      {
        "command": "8XY4",
        "label": "Add registers",
        "description": "VX = VX + VY, with carry in VF.",
        "trySnippet": "6005\n6103\n8014\n3008\n60FF\n00FD",
        "displaySnippet": "8014"
      },
      {
        "command": "ANNN",
        "label": "Set the index register",
        "description": "I points at sprite data.",
        "trySnippet": "@0x300: F0 90 90 90 F0\nA300\n600A\n610A\nD015\n00FD",
        "displaySnippet": "A300"
      },
      {
        "command": "DXYN",
        "label": "Draw a sprite",
        "description": "XOR N bytes from memory at (VX, VY).",
        "trySnippet": "@0x300: F0 90 90 90 F0\nA300\n600A\n610A\nD015\n00FD",
        "displaySnippet": "D015"
      },
      {
        "command": "3XNN",
        "label": "Skip if equal",
        "description": "Skip the next opcode when VX equals NN.",
        "trySnippet": "6005\n6103\n8014\n3008\n60FF\n00FD",
        "displaySnippet": "3008"
      },
      {
        "command": "1NNN",
        "label": "Jump",
        "description": "Set the program counter to address NNN.",
        "trySnippet": "1204\n60FF\n00FD",
        "displaySnippet": "1204 jumps over 60FF"
      },
      {
        "command": "00E0 / 00FD",
        "label": "Clear and halt",
        "description": "Clear the display, or stop the console.",
        "trySnippet": "@0x300: F0 90 90 90 F0\nA300\n600A\n610A\nD015\n00FD",
        "displaySnippet": "00FD"
      }
    ],
    "examples": [
      {
        "id": "draw-zero",
        "title": "Draw Number '0' Sprite",
        "description": "Load a 5-row hollow square sprite and draw it at (10, 10).",
        "code": "@0x300: F0 90 90 90 F0\nA300\n600A\n610A\nD015\n00FD"
      },
      {
        "id": "walk-loop",
        "title": "Bouncing Pixel Loop",
        "description": "Draw a pixel, move it right, and repeat until the counter reaches 5.",
        "code": "@0x300: 80\nA300\n6000\n6105\n6200\nD011\n7003\n7201\n3205\n1208\n00FD"
      },
      {
        "id": "xor-erase",
        "title": "XOR Sprite Erase Demo",
        "description": "Drawing the same sprite twice XORs every pixel back off.",
        "code": "@0x300: F0 90 90 90 F0\nA300\n600A\n610A\nD015\nD015\n00FD"
      },
      {
        "id": "add-skip",
        "title": "Register Addition & Skip",
        "description": "5 + 3 is 8, so SE skips the 60FF opcode.",
        "code": "6005\n6103\n8014\n3008\n60FF\n00FD"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "enigma",
    "name": "Enigma Rotor Machine",
    "category": "low-level",
    "difficulty": "intermediate",
    "featuredRank": 8,
    "dsaConceptTag": "Polyalphabetic Ciphers & Rotor Stepping",
    "summary": "Enigma is an electromechanical polyalphabetic cipher. Each keypress steps rotors, then a letter travels through the plugboard, rotors, reflector, and back.",
    "dsaTakeaway": "The same wiring runs in both directions, so encryption is its own inverse. Rotor stepping changes the substitution for every character, which defeats a simple frequency count.",
    "cheatSheet": [
      {
        "command": "ROTORS: I II III",
        "label": "Rotor order",
        "description": "Left to right. The signal enters the rightmost rotor first.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG:\nHELLO",
        "displaySnippet": "ROTORS: I II III"
      },
      {
        "command": "POS: A A A",
        "label": "Rotor positions",
        "description": "Starting window letters for the three rotors.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG:\nHELLO",
        "displaySnippet": "POS: A A A"
      },
      {
        "command": "PLUG: A-B",
        "label": "Plugboard",
        "description": "Swap pairs of letters before and after the rotor path.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG: A-B\nHELLO",
        "displaySnippet": "PLUG: A-B"
      },
      {
        "command": "forward path",
        "label": "Plugboard to reflector",
        "description": "The signal goes right rotor, middle, left, then reflects.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG:\nHELLO",
        "displaySnippet": "PB -> III -> II -> I -> REF"
      },
      {
        "command": "reflected path",
        "label": "Reflector back",
        "description": "The reflected signal returns through the rotors in reverse.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG:\nHELLO",
        "displaySnippet": "REF -> I -> II -> III -> PB"
      },
      {
        "command": "notch turnover",
        "label": "Rotor stepping",
        "description": "A notch on the right rotor can step the middle rotor. The middle notch can double-step.",
        "trySnippet": "ROTORS: I II III\nPOS: A A U\nPLUG:\nAAAA",
        "displaySnippet": "POS: A A U"
      },
      {
        "command": "reciprocal",
        "label": "Encrypt equals decrypt",
        "description": "Run the ciphertext through the same settings to get the plaintext back.",
        "trySnippet": "ROTORS: I II III\nPOS: A A A\nPLUG:\nILBDA",
        "displaySnippet": "ILBDA becomes HELLO"
      }
    ],
    "examples": [
      {
        "id": "encrypt-hello",
        "title": "Encrypt \"HELLO\" (Rotor Stepping)",
        "description": "The three rotors step before each letter. HELLO encrypts to ILBDA.",
        "code": "ROTORS: I II III\nPOS: A A A\nPLUG:\nHELLO"
      },
      {
        "id": "reciprocal",
        "title": "Reciprocal Decrypt Demo",
        "description": "ILBDA through the same settings returns HELLO.",
        "code": "ROTORS: I II III\nPOS: A A A\nPLUG:\nILBDA"
      },
      {
        "id": "notch-turnover",
        "title": "Middle-Rotor Notch Turnover",
        "description": "Starting the right rotor at U means the next turn reaches V and steps the middle rotor.",
        "code": "ROTORS: I II III\nPOS: A A U\nPLUG:\nAAAA"
      },
      {
        "id": "plugboard-effect",
        "title": "Plugboard Swap Effect",
        "description": "Adding A-B changes HELLO from ILBDA to ILADB.",
        "code": "ROTORS: I II III\nPOS: A A A\nPLUG: A-B\nHELLO"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "btree",
    "name": "B+ Tree Index",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Balanced Search Trees & Node Splits",
    "summary": "A B+ tree keeps sorted keys in a balanced hierarchy. Internal nodes route by separator keys, and leaves hold the data and link to the next leaf for range scans.",
    "dsaTakeaway": "Splits keep every root-to-leaf path the same height. Internal separators are routing hints, while the linked leaves make ordered range queries linear.",
    "cheatSheet": [
      {
        "command": "INSERT 10",
        "label": "Insert a key",
        "description": "Search to a leaf, insert in sorted order, then split if it overflows.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40",
        "displaySnippet": "INSERT 10"
      },
      {
        "command": "FIND 35",
        "label": "Look up a key",
        "description": "Walk the routing keys to a leaf and check its bucket.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nFIND 35\nFIND 70",
        "displaySnippet": "FIND 35"
      },
      {
        "command": "order 4",
        "label": "Capacity",
        "description": "At most 3 keys per node, so the fourth key causes a split.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40",
        "displaySnippet": "4 keys overflow"
      },
      {
        "command": "leaf split",
        "label": "Promote a separator",
        "description": "A leaf splits in half and its first right key moves up as a separator.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40",
        "displaySnippet": "10 20 | 30 40 -> root 30"
      },
      {
        "command": "root split",
        "label": "A new level",
        "description": "When the root overflows, a new root is created above it.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nINSERT 90\nINSERT 100",
        "displaySnippet": "10 inserts"
      },
      {
        "command": "next leaf",
        "label": "Range-linked leaves",
        "description": "Leaves form a horizontal chain for ordered scans.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nFIND 50",
        "displaySnippet": "FIND 50 after inserts"
      }
    ],
    "examples": [
      {
        "id": "first-split",
        "title": "Sequential Insert & First Split",
        "description": "The fourth insert overflows a leaf and promotes 30.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40"
      },
      {
        "id": "root-split",
        "title": "Multi-Level Root Split",
        "description": "Ten sequential inserts create a new root and a three-level tree.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nINSERT 90\nINSERT 100"
      },
      {
        "id": "range-leaves",
        "title": "Range-Linked Leaf Traversal",
        "description": "Six inserts create linked leaves. FIND 50 lands in the middle leaf.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nFIND 50"
      },
      {
        "id": "lookup-path",
        "title": "Key Lookup Path (FIND)",
        "description": "FIND 35 misses, then FIND 70 follows the separators to a hit.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nFIND 35\nFIND 70"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "compression",
    "name": "Compression Trees",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "Priority Queues & Prefix Trees",
    "summary": "Turns plain text into variable-length binary bitstreams by assigning shorter bit codes to frequent characters and longer codes to rare ones.",
    "dsaTakeaway": "Huffman coding uses a Min-Heap (Priority Queue) to greedily merge the two lowest-frequency nodes bottom-up, guaranteeing optimal prefix-free compression used inside ZIP, PNG, and MP3 files.",
    "cheatSheet": [
      {
        "command": "frequency count",
        "label": "Count characters",
        "description": "Each character becomes a weighted leaf.",
        "trySnippet": "ABRACADABRA"
      },
      {
        "command": "min-heap",
        "label": "Priority queue",
        "description": "The two lightest nodes sit at the front.",
        "trySnippet": "ABRACADABRA"
      },
      {
        "command": "merge",
        "label": "Greedy merge",
        "description": "Pop two nodes, make a parent with their combined weight, and push it back.",
        "trySnippet": "AAAAABBC"
      },
      {
        "command": "0 / 1",
        "label": "Prefix codes",
        "description": "Left edges are 0 and right edges are 1. Leaves get the path from the root.",
        "trySnippet": "ABRACADABRA"
      },
      {
        "command": "bitstream",
        "label": "Encode the text",
        "description": "Replace each character with its code and concatenate.",
        "trySnippet": "BEEP BOOP BEER!"
      },
      {
        "command": "ratio",
        "label": "Measure the savings",
        "description": "Compare the encoded bit count with 8-bit ASCII.",
        "trySnippet": "ABCDEFGH"
      }
    ],
    "examples": [
      {
        "id": "abracadabra",
        "title": "Classic \"ABRACADABRA\"",
        "description": "A is the runaway favourite, so it gets the shortest code.",
        "code": "ABRACADABRA"
      },
      {
        "id": "skewed",
        "title": "Skewed Frequencies (\"AAAAABBC\")",
        "description": "Five As, two Bs, and one C make a very lopsided tree.",
        "code": "AAAAABBC"
      },
      {
        "id": "beep",
        "title": "\"BEEP BOOP BEER!\"",
        "description": "Spaces and punctuation are symbols too.",
        "code": "BEEP BOOP BEER!"
      },
      {
        "id": "uniform",
        "title": "Uniform Distribution (\"ABCDEFGH\")",
        "description": "Eight equally likely characters produce eight equal-length codes.",
        "code": "ABCDEFGH"
      }
    ],
    "subCartridges": [
      {
        "id": "huffman",
        "name": "Huffman Coding",
        "badge": "Min-Heap",
        "summary": "Bottom-up compression: count characters, merge the two lightest nodes, and read the codes from the finished tree.",
        "dsaTakeaway": "A min-heap repeatedly exposes the two smallest weights. Merging them greedily produces an optimal prefix-free code.",
        "cheatSheet": [
          {
            "command": "frequency count",
            "label": "Count characters",
            "description": "Each character becomes a weighted leaf.",
            "trySnippet": "ABRACADABRA"
          },
          {
            "command": "min-heap",
            "label": "Priority queue",
            "description": "The two lightest nodes sit at the front.",
            "trySnippet": "ABRACADABRA"
          },
          {
            "command": "merge",
            "label": "Greedy merge",
            "description": "Pop two nodes, make a parent with their combined weight, and push it back.",
            "trySnippet": "AAAAABBC"
          },
          {
            "command": "0 / 1",
            "label": "Prefix codes",
            "description": "Left edges are 0 and right edges are 1. Leaves get the path from the root.",
            "trySnippet": "ABRACADABRA"
          },
          {
            "command": "bitstream",
            "label": "Encode the text",
            "description": "Replace each character with its code and concatenate.",
            "trySnippet": "BEEP BOOP BEER!"
          },
          {
            "command": "ratio",
            "label": "Measure the savings",
            "description": "Compare the encoded bit count with 8-bit ASCII.",
            "trySnippet": "ABCDEFGH"
          }
        ],
        "examples": [
          {
            "id": "abracadabra",
            "title": "Classic \"ABRACADABRA\"",
            "description": "A is the runaway favourite, so it gets the shortest code.",
            "code": "ABRACADABRA"
          },
          {
            "id": "skewed",
            "title": "Skewed Frequencies (\"AAAAABBC\")",
            "description": "Five As, two Bs, and one C make a very lopsided tree.",
            "code": "AAAAABBC"
          },
          {
            "id": "beep",
            "title": "\"BEEP BOOP BEER!\"",
            "description": "Spaces and punctuation are symbols too.",
            "code": "BEEP BOOP BEER!"
          },
          {
            "id": "uniform",
            "title": "Uniform Distribution (\"ABCDEFGH\")",
            "description": "Eight equally likely characters produce eight equal-length codes.",
            "code": "ABCDEFGH"
          }
        ]
      },
      {
        "id": "shannon-fano",
        "name": "Shannon-Fano Coding",
        "badge": "Top-Down",
        "summary": "Top-down compression: sort by frequency, split into two nearly equal-weight groups, and recurse.",
        "dsaTakeaway": "Shannon-Fano is the top-down counterpart. It is prefix-free and simple, but an even split does not guarantee Huffman-optimal code lengths.",
        "cheatSheet": [
          {
            "command": "sort desc",
            "label": "Heaviest first",
            "description": "Order characters from most frequent to least frequent.",
            "trySnippet": "ABRACADABRA"
          },
          {
            "command": "split",
            "label": "Balance the weights",
            "description": "Cut the sorted list where the two total weights are closest.",
            "trySnippet": "AAAAABBC"
          },
          {
            "command": "recurse",
            "label": "Repeat on each half",
            "description": "The left group gets 0 and the right group gets 1, then each half splits again.",
            "trySnippet": "ABRACADABRA"
          },
          {
            "command": "prefix code",
            "label": "Read the leaves",
            "description": "Every leaf receives the edge labels on its root path.",
            "trySnippet": "BEEP BOOP BEER!"
          },
          {
            "command": "bitstream",
            "label": "Encode the text",
            "description": "Use the codebook to build the binary ribbon.",
            "trySnippet": "ABCDEFGH"
          }
        ],
        "examples": [
          {
            "id": "abracadabra",
            "title": "Classic \"ABRACADABRA\"",
            "description": "A is the runaway favourite, so it gets the shortest code.",
            "code": "ABRACADABRA"
          },
          {
            "id": "skewed",
            "title": "Skewed Frequencies (\"AAAAABBC\")",
            "description": "Five As, two Bs, and one C make a very lopsided tree.",
            "code": "AAAAABBC"
          },
          {
            "id": "beep",
            "title": "\"BEEP BOOP BEER!\"",
            "description": "Spaces and punctuation are symbols too.",
            "code": "BEEP BOOP BEER!"
          },
          {
            "id": "uniform",
            "title": "Uniform Distribution (\"ABCDEFGH\")",
            "description": "Eight equally likely characters produce eight equal-length codes.",
            "code": "ABCDEFGH"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "pathfinding",
    "name": "Pathfinding Grid",
    "category": "low-level",
    "difficulty": "beginner",
    "featuredRank": 12,
    "dsaConceptTag": "Shortest-Path Graphs & Priority Queues",
    "summary": "Pathfinding turns a map into a weighted graph. The frontier is a min-priority queue, and each pop settles the cheapest known route to a cell.",
    "dsaTakeaway": "Dijkstra expands by g, and A* expands by g + h. A consistent heuristic keeps A* optimal while usually exploring fewer cells.",
    "cheatSheet": [
      {
        "command": "S E",
        "label": "Start and end",
        "description": "The grid needs exactly one S and one E.",
        "trySnippet": "S.....\n......\n.....E",
        "displaySnippet": "S.....E"
      },
      {
        "command": ".",
        "label": "Open ground",
        "description": "Cost 1.",
        "trySnippet": "S.....\n......\n.....E"
      },
      {
        "command": "~",
        "label": "Mud",
        "description": "Cost 3.",
        "trySnippet": "S~~~~E\n......"
      },
      {
        "command": "#",
        "label": "Wall",
        "description": "Impassable.",
        "trySnippet": "S.#.....\n.#.#.###\n.#.#...#\n.#.###.#\n.#.....#\n.....#.E"
      },
      {
        "command": "g / f",
        "label": "Scores",
        "description": "g is the cost so far. f is g plus the heuristic.",
        "trySnippet": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
      },
      {
        "command": "priority queue",
        "label": "Frontier",
        "description": "The lowest f pops first.",
        "trySnippet": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
      },
      {
        "command": "path",
        "label": "Traceback",
        "description": "Follow parent links from E back to S.",
        "trySnippet": "S.#.....\n.#.#.###\n.#.#...#\n.#.###.#\n.#.....#\n.....#.E"
      }
    ],
    "examples": [
      {
        "id": "corridor",
        "title": "Simple Corridor (S to E)",
        "description": "Open ground with no walls. Every move costs 1.",
        "code": "S.....\n......\n.....E"
      },
      {
        "id": "u-trap",
        "title": "U-Shaped Wall Trap (Dijkstra vs A*)",
        "description": "The target sits inside a wall pocket. Compare how many cells each algorithm expands.",
        "code": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
      },
      {
        "id": "mud",
        "title": "Weighted Mud Detour (~)",
        "description": "Mud costs 3, so the cheap route goes around it.",
        "code": "S~~~~E\n......"
      },
      {
        "id": "maze",
        "title": "Maze Shortest Path",
        "description": "A wall maze where the optimal route has to weave.",
        "code": "S.#.....\n.#.#.###\n.#.#...#\n.#.###.#\n.#.....#\n.....#.E"
      }
    ],
    "subCartridges": [
      {
        "id": "dijkstra",
        "name": "Dijkstra's Algorithm",
        "badge": "g only",
        "summary": "Pop the lowest g. The heuristic is always zero.",
        "dsaTakeaway": "Dijkstra is optimal for non-negative weights because the cheapest unvisited node cannot be improved later.",
        "cheatSheet": [
          {
            "command": "g",
            "label": "Cost so far",
            "description": "The frontier pops the smallest g.",
            "trySnippet": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
          }
        ],
        "examples": [
          {
            "id": "corridor",
            "title": "Simple Corridor (S to E)",
            "description": "Open ground with no walls. Every move costs 1.",
            "code": "S.....\n......\n.....E"
          },
          {
            "id": "u-trap",
            "title": "U-Shaped Wall Trap (Dijkstra vs A*)",
            "description": "The target sits inside a wall pocket. Compare how many cells each algorithm expands.",
            "code": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
          },
          {
            "id": "mud",
            "title": "Weighted Mud Detour (~)",
            "description": "Mud costs 3, so the cheap route goes around it.",
            "code": "S~~~~E\n......"
          },
          {
            "id": "maze",
            "title": "Maze Shortest Path",
            "description": "A wall maze where the optimal route has to weave.",
            "code": "S.#.....\n.#.#.###\n.#.#...#\n.#.###.#\n.#.....#\n.....#.E"
          }
        ]
      },
      {
        "id": "astar",
        "name": "A* Search (Manhattan Heuristic)",
        "badge": "g + h",
        "summary": "Pop the lowest g + Manhattan distance to E.",
        "dsaTakeaway": "A* focuses the search toward the target. With an admissible, consistent heuristic it returns the same optimal path.",
        "cheatSheet": [
          {
            "command": "f = g + h",
            "label": "Heuristic score",
            "description": "h is the Manhattan distance to E.",
            "trySnippet": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
          }
        ],
        "examples": [
          {
            "id": "corridor",
            "title": "Simple Corridor (S to E)",
            "description": "Open ground with no walls. Every move costs 1.",
            "code": "S.....\n......\n.....E"
          },
          {
            "id": "u-trap",
            "title": "U-Shaped Wall Trap (Dijkstra vs A*)",
            "description": "The target sits inside a wall pocket. Compare how many cells each algorithm expands.",
            "code": "S.....\n.####.\n.#..#.\n.#E.#.\n.#..#.\n.#...."
          },
          {
            "id": "mud",
            "title": "Weighted Mud Detour (~)",
            "description": "Mud costs 3, so the cheap route goes around it.",
            "code": "S~~~~E\n......"
          },
          {
            "id": "maze",
            "title": "Maze Shortest Path",
            "description": "A wall maze where the optimal route has to weave.",
            "code": "S.#.....\n.#.#.###\n.#.#...#\n.#.###.#\n.#.....#\n.....#.E"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "crypto",
    "name": "Public-Key Crypto",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Modular Arithmetic & Key Exchange",
    "summary": "Public-key crypto uses one-way arithmetic. RSA multiplies two primes and exponentiates modulo N, while Diffie-Hellman exchanges public shares to derive a shared secret.",
    "dsaTakeaway": "Factoring and discrete logarithms are easy to state and hard to reverse at scale. The same modPow primitive powers encryption, signatures, and key exchange.",
    "cheatSheet": [
      {
        "command": "P = 11, Q = 13",
        "label": "Two primes",
        "description": "Their product is the public modulus N.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "E = 7",
        "label": "Public exponent",
        "description": "E must be coprime with PHI.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "MSG = 9",
        "label": "Message",
        "description": "A number smaller than N.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "N = P * Q",
        "label": "Public modulus",
        "description": "Published with E.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "PHI = (P-1)(Q-1)",
        "label": "Totient",
        "description": "Kept private.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "D = E^-1 mod PHI",
        "label": "Private exponent",
        "description": "The modular inverse of E.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "C = MSG^E mod N",
        "label": "Encrypt",
        "description": "The ciphertext crosses the public wire.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "command": "M = C^D mod N",
        "label": "Decrypt",
        "description": "Recover the original message.",
        "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
      }
    ],
    "examples": [
      {
        "id": "rsa-basic",
        "title": "RSA Encrypt & Decrypt (MSG = 9)",
        "description": "Build N, PHI, D, encrypt 9, then decrypt it.",
        "code": "P = 11, Q = 13, E = 7, MSG = 9"
      },
      {
        "id": "rsa-char",
        "title": "RSA Text Character ('H' = 72)",
        "description": "72 encrypts and decrypts back to 72, which is H in ASCII.",
        "code": "P = 11, Q = 13, E = 7, MSG = 72"
      },
      {
        "id": "rsa-weak",
        "title": "Small-Prime Brute-Force Weakness",
        "description": "N = 15 factors almost instantly, so the private key is not private.",
        "code": "P = 3, Q = 5, E = 3, MSG = 7"
      }
    ],
    "subCartridges": [
      {
        "id": "rsa",
        "name": "RSA Encryption (Tiny Keys)",
        "badge": "Factoring",
        "summary": "Choose two primes, publish N and E, keep PHI and D, then encrypt and decrypt with modular powers.",
        "dsaTakeaway": "RSA security rests on factoring N being hard. Tiny keys make the whole calculation visible, and also make it trivial to break.",
        "cheatSheet": [
          {
            "command": "P = 11, Q = 13",
            "label": "Two primes",
            "description": "Their product is the public modulus N.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "E = 7",
            "label": "Public exponent",
            "description": "E must be coprime with PHI.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "MSG = 9",
            "label": "Message",
            "description": "A number smaller than N.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "N = P * Q",
            "label": "Public modulus",
            "description": "Published with E.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "PHI = (P-1)(Q-1)",
            "label": "Totient",
            "description": "Kept private.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "D = E^-1 mod PHI",
            "label": "Private exponent",
            "description": "The modular inverse of E.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "C = MSG^E mod N",
            "label": "Encrypt",
            "description": "The ciphertext crosses the public wire.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "command": "M = C^D mod N",
            "label": "Decrypt",
            "description": "Recover the original message.",
            "trySnippet": "P = 11, Q = 13, E = 7, MSG = 9"
          }
        ],
        "examples": [
          {
            "id": "rsa-basic",
            "title": "RSA Encrypt & Decrypt (MSG = 9)",
            "description": "Build N, PHI, D, encrypt 9, then decrypt it.",
            "code": "P = 11, Q = 13, E = 7, MSG = 9"
          },
          {
            "id": "rsa-char",
            "title": "RSA Text Character ('H' = 72)",
            "description": "72 encrypts and decrypts back to 72, which is H in ASCII.",
            "code": "P = 11, Q = 13, E = 7, MSG = 72"
          },
          {
            "id": "rsa-weak",
            "title": "Small-Prime Brute-Force Weakness",
            "description": "N = 15 factors almost instantly, so the private key is not private.",
            "code": "P = 3, Q = 5, E = 3, MSG = 7"
          }
        ]
      },
      {
        "id": "diffie-hellman",
        "name": "Diffie-Hellman Key Exchange",
        "badge": "Discrete log",
        "summary": "Both sides mix a public base with a private exponent, exchange the results, and raise again to reach the same secret.",
        "dsaTakeaway": "The shared secret never crosses the wire. An eavesdropper sees A and B but would need a discrete logarithm to recover a or b.",
        "cheatSheet": [
          {
            "command": "PRIME = 23, GEN = 5",
            "label": "Public parameters",
            "description": "Both sides agree on a prime and generator.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "ALICE_SECRET = 6",
            "label": "Alice private key",
            "description": "Never leaves Alice.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "BOB_SECRET = 15",
            "label": "Bob private key",
            "description": "Never leaves Bob.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "A = GEN^a mod P",
            "label": "Alice public share",
            "description": "Sent across the wire.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "B = GEN^b mod P",
            "label": "Bob public share",
            "description": "Sent across the wire.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "S = B^a = A^b",
            "label": "Shared secret",
            "description": "Both sides arrive at the same number.",
            "trySnippet": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "command": "small prime",
            "label": "Discrete log weakness",
            "description": "Tiny primes can be brute-forced.",
            "trySnippet": "PRIME = 7, GEN = 3, ALICE_SECRET = 2, BOB_SECRET = 5"
          }
        ],
        "examples": [
          {
            "id": "dh-basic",
            "title": "Diffie-Hellman Shared Secret",
            "description": "Alice and Bob exchange public shares and derive the same secret.",
            "code": "PRIME = 23, GEN = 5, ALICE_SECRET = 6, BOB_SECRET = 15"
          },
          {
            "id": "dh-weak",
            "title": "Small-Prime Brute-Force Weakness",
            "description": "With prime 7, the secret exponents are easy to guess.",
            "code": "PRIME = 7, GEN = 3, ALICE_SECRET = 2, BOB_SECRET = 5"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "skiplist",
    "name": "Skip List Index",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Multi-Level Probabilistic Linked Lists",
    "summary": "A skip list is a sorted linked list with express lanes above it. Searching races right on high levels and drops when the next key is too large.",
    "dsaTakeaway": "Layered linked lists trade extra pointers for faster search, with expected O(log n) behavior. Deterministic tower heights keep traces reproducible.",
    "cheatSheet": [
      {
        "command": "INSERT 10",
        "label": "Insert a key",
        "description": "Find predecessors at every level, then link a new tower.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80",
        "displaySnippet": "INSERT 10"
      },
      {
        "command": "SEARCH 60",
        "label": "Search a key",
        "description": "Move right while the next key is smaller, then drop a level.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 60",
        "displaySnippet": "SEARCH 60"
      },
      {
        "command": "tower height",
        "label": "Deterministic levels",
        "description": "A hash of the key picks a height from 1 to 4.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80",
        "displaySnippet": "height 1 to 4"
      },
      {
        "command": "L0",
        "label": "Base list",
        "description": "Level 0 contains every key in sorted order.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 20\nSEARCH 50",
        "displaySnippet": "sorted walk"
      },
      {
        "command": "drop",
        "label": "Descend when overshot",
        "description": "If the next key is too large, go down one level.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 65",
        "displaySnippet": "SEARCH 65"
      },
      {
        "command": "H",
        "label": "Head sentinel",
        "description": "Every level starts at the head node.",
        "trySnippet": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80"
      }
    ],
    "examples": [
      {
        "id": "build-index",
        "title": "Build 4-Level Express Index",
        "description": "Insert eight keys and watch the deterministic towers stack up.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80"
      },
      {
        "id": "fast-search",
        "title": "Fast Express Search (SEARCH)",
        "description": "Search 60 using the upper lanes before dropping to Level 0.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 60"
      },
      {
        "id": "miss",
        "title": "Miss & Boundary Drop",
        "description": "Search 65, overshoot, drop levels, and confirm the miss.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 65"
      },
      {
        "id": "range-walk",
        "title": "Sorted Range Walk (Level 0)",
        "description": "Two searches show the sorted base list moving left to right.",
        "code": "INSERT 10\nINSERT 20\nINSERT 30\nINSERT 40\nINSERT 50\nINSERT 60\nINSERT 70\nINSERT 80\nSEARCH 20\nSEARCH 50"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "hamming",
    "name": "Hamming Error Correction",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "Parity Bits & Single-Bit Error Repair",
    "summary": "Hamming codes add parity bits to detect and repair one-bit errors. Each parity bit checks an overlapping set of positions, so a failed set points at the damaged bit.",
    "dsaTakeaway": "Overlapping parity checks form a binary address for the error. The syndrome is the position number, and correcting it is just flipping one bit.",
    "cheatSheet": [
      {
        "command": "ENCODE 1011",
        "label": "Build a frame",
        "description": "Place data at 3,5,6,7 and compute P1, P2, P4.",
        "trySnippet": "ENCODE 1011\nDECODE"
      },
      {
        "command": "FLIP_BIT 3",
        "label": "Inject noise",
        "description": "Toggle one transmitted bit.",
        "trySnippet": "ENCODE 1011\nFLIP_BIT 3\nDECODE"
      },
      {
        "command": "DECODE",
        "label": "Check and repair",
        "description": "Recompute parity, form the syndrome, flip the bad bit, and extract data.",
        "trySnippet": "ENCODE 1011\nFLIP_BIT 3\nDECODE"
      },
      {
        "command": "P1",
        "label": "Check 1,3,5,7",
        "description": "The first syndrome bit.",
        "trySnippet": "ENCODE 1011\nFLIP_BIT 2\nDECODE"
      },
      {
        "command": "P2",
        "label": "Check 2,3,6,7",
        "description": "The second syndrome bit.",
        "trySnippet": "ENCODE 1011\nFLIP_BIT 2\nDECODE"
      },
      {
        "command": "P4",
        "label": "Check 4,5,6,7",
        "description": "The third syndrome bit.",
        "trySnippet": "ENCODE 1011\nDECODE"
      },
      {
        "command": "syndrome",
        "label": "P4 P2 P1",
        "description": "A binary address from 1 to 7, or 0 for no error.",
        "trySnippet": "ENCODE 1011\nFLIP_BIT 3\nDECODE"
      }
    ],
    "examples": [
      {
        "id": "clean",
        "title": "Clean Encode & Decode (1011)",
        "description": "No error, so the syndrome is 0 and 1011 comes back.",
        "code": "ENCODE 1011\nDECODE"
      },
      {
        "id": "flip-data",
        "title": "Single-Bit Flip & Auto-Heal",
        "description": "Bit 3 is corrupted, the syndrome is 3, and it is flipped back.",
        "code": "ENCODE 1011\nFLIP_BIT 3\nDECODE"
      },
      {
        "id": "flip-parity",
        "title": "Parity Bit Corruption (P2)",
        "description": "Bit 2 is corrupted, which is P2 itself.",
        "code": "ENCODE 1011\nFLIP_BIT 2\nDECODE"
      },
      {
        "id": "all-ones",
        "title": "All-Ones Frame (1111)",
        "description": "Four data 1s produce parity bits that are all 1 too.",
        "code": "ENCODE 1111\nDECODE"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "deadlock",
    "name": "Mutex & Deadlock Analyzer",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Concurrency Locks & Cycle Detection",
    "summary": "A deadlock analyzer tracks who owns each lock and who is waiting for it. If the wait-for edges form a cycle, no thread in the cycle can proceed.",
    "dsaTakeaway": "Deadlock is a cycle in a resource allocation graph. Consistent lock ordering prevents the cycle before it forms.",
    "cheatSheet": [
      {
        "command": "T1 ACQUIRE M1",
        "label": "Acquire a lock",
        "description": "Take a mutex or start waiting if another thread owns it.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1"
      },
      {
        "command": "T1 RELEASE M1",
        "label": "Release a lock",
        "description": "Free the mutex and hand it to a waiter if there is one.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 RELEASE M2\nT1 RELEASE M2\nT1 RELEASE M1"
      },
      {
        "command": "held-by edge",
        "label": "Mutex to owner",
        "description": "A solid arrow from a mutex to the thread holding it.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1"
      },
      {
        "command": "wait-for edge",
        "label": "Thread to mutex",
        "description": "A dashed arrow from a blocked thread to the mutex it wants.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1"
      },
      {
        "command": "cycle",
        "label": "Deadlock",
        "description": "A cycle through threads and mutexes means nobody can move.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1"
      },
      {
        "command": "lock order",
        "label": "Prevention",
        "description": "If every thread acquires locks in the same order, no cycle forms.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 RELEASE M2\nT1 RELEASE M2\nT1 RELEASE M1"
      },
      {
        "command": "release",
        "label": "Recovery",
        "description": "Releasing a mutex can hand it to a waiter and break the cycle.",
        "trySnippet": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1\nT2 RELEASE M2"
      }
    ],
    "examples": [
      {
        "id": "safe",
        "title": "Safe Lock Ordering (No Deadlock)",
        "description": "T1 blocks briefly on M2, but T2 releases it and the graph stays acyclic.",
        "code": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 RELEASE M2\nT1 RELEASE M2\nT1 RELEASE M1"
      },
      {
        "id": "classic",
        "title": "Classic AB-BA Circular Deadlock",
        "description": "T1 holds M1 and waits for M2. T2 holds M2 and waits for M1.",
        "code": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1"
      },
      {
        "id": "philosophers",
        "title": "3-Thread Dining Philosophers",
        "description": "Each thread holds one mutex and waits for the next, forming a three-thread cycle.",
        "code": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT3 ACQUIRE M3\nT1 ACQUIRE M2\nT2 ACQUIRE M3\nT3 ACQUIRE M1"
      },
      {
        "id": "unblock",
        "title": "Lock Release & Unblock",
        "description": "After the deadlock forms, T2 releases M2 and breaks the cycle.",
        "code": "T1 ACQUIRE M1\nT2 ACQUIRE M2\nT1 ACQUIRE M2\nT2 ACQUIRE M1\nT2 RELEASE M2"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "merkle",
    "name": "Merkle Hash Tree",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "Cryptographic Hash Trees & Proofs",
    "summary": "A Merkle tree hashes data at the leaves and hashes pairs upward until one root remains. Changing one leaf changes every hash on its path.",
    "dsaTakeaway": "A single root commits to the whole dataset. An inclusion proof needs only the sibling hash at each level, so verification is O(log n).",
    "cheatSheet": [
      {
        "command": "DATA [\"tx1\", \"tx2\"]",
        "label": "Build the tree",
        "description": "Each string becomes a leaf hash, then pairs combine upward.",
        "trySnippet": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]",
        "displaySnippet": "DATA [...]"
      },
      {
        "command": "TAMPER 1 \"hacked\"",
        "label": "Change one leaf",
        "description": "The leaf hash and every ancestor hash change.",
        "trySnippet": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]\nTAMPER 1 \"hacked\"",
        "displaySnippet": "TAMPER 1 \"hacked\""
      },
      {
        "command": "PROOF 2",
        "label": "Inclusion proof",
        "description": "Collect the sibling hash at each level from leaf to root.",
        "trySnippet": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]\nPROOF 2",
        "displaySnippet": "PROOF 2"
      },
      {
        "command": "Merkle root",
        "label": "The commitment",
        "description": "One hash summarizes every leaf.",
        "trySnippet": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]",
        "displaySnippet": "root hash"
      },
      {
        "command": "sibling",
        "label": "Proof nodes",
        "description": "Each proof level needs the other child of the parent.",
        "trySnippet": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]\nPROOF 2",
        "displaySnippet": "O(log n) hashes"
      },
      {
        "command": "odd leaf count",
        "label": "Duplicate the last leaf",
        "description": "An odd level duplicates its final node before pairing.",
        "trySnippet": "DATA [\"a\", \"b\", \"c\"]\nPROOF 2",
        "displaySnippet": "DATA [\"a\", \"b\", \"c\"]"
      }
    ],
    "examples": [
      {
        "id": "four-blocks",
        "title": "4-Block Merkle Root Build",
        "description": "Four leaves combine into two parents and one root.",
        "code": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]"
      },
      {
        "id": "tamper",
        "title": "Tamper Detection Avalanche",
        "description": "Changing tx2 changes its leaf hash, its parent, and the root.",
        "code": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]\nTAMPER 1 \"hacked\""
      },
      {
        "id": "proof",
        "title": "O(log n) Inclusion Proof",
        "description": "Leaf 2 needs only its sibling at each level to verify the root.",
        "code": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\"]\nPROOF 2"
      },
      {
        "id": "ledger",
        "title": "8-Transaction Ledger",
        "description": "Eight transactions form a four-level tree and a three-hash proof.",
        "code": "DATA [\"tx1\", \"tx2\", \"tx3\", \"tx4\", \"tx5\", \"tx6\", \"tx7\", \"tx8\"]\nPROOF 5"
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "scheduler",
    "name": "OS Process Scheduler",
    "category": "low-level",
    "difficulty": "beginner",
    "dsaConceptTag": "CPU Preemption & Scheduling Queues",
    "summary": "A process scheduler multiplexes one CPU across many runnable processes. Arrivals enter a ready queue, the dispatcher picks one, and preemption decides when it goes back.",
    "dsaTakeaway": "Round-robin optimizes fairness and response time, while SJF optimizes average waiting time if you can predict bursts. Every scheduling policy trades one metric for another.",
    "cheatSheet": [
      {
        "command": "PROC P1 arrival=0 burst=5",
        "label": "Define a process",
        "description": "Arrival is when it becomes ready. Burst is how much CPU it needs.",
        "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
      },
      {
        "command": "ready queue",
        "label": "Waiting line",
        "description": "Arrived processes wait here for the CPU.",
        "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
      },
      {
        "command": "Gantt",
        "label": "Timeline",
        "description": "One colored block per tick of CPU time.",
        "trySnippet": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
      },
      {
        "command": "avg waiting",
        "label": "The metric",
        "description": "Average of completion minus arrival minus burst.",
        "trySnippet": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
      }
    ],
    "examples": [
      {
        "id": "three-jobs",
        "title": "3-Process Time Slicing",
        "description": "Three arrivals share the CPU two ticks at a time.",
        "code": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
      },
      {
        "id": "staggered",
        "title": "Staggered Arrival Burst",
        "description": "Arrivals keep joining the ready queue while a job runs.",
        "code": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
      },
      {
        "id": "short-first",
        "title": "Short-Job Priority Advantage",
        "description": "Compare round-robin fairness with SJF average waiting time.",
        "code": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
      },
      {
        "id": "starvation",
        "title": "Starvation vs. Fairness Demo",
        "description": "A long job can be starved by short arrivals under SJF, but round-robin shares the CPU.",
        "code": "PROC P1 arrival=0 burst=10\nPROC P2 arrival=1 burst=1\nPROC P3 arrival=2 burst=1\nPROC P4 arrival=3 burst=1"
      }
    ],
    "subCartridges": [
      {
        "id": "round-robin",
        "name": "Round-Robin (Quantum = 2)",
        "badge": "Fair",
        "summary": "Every ready process gets at most two ticks before returning to the back of the queue.",
        "dsaTakeaway": "Round-robin bounds response time. A small quantum feels fair but adds context switches.",
        "cheatSheet": [
          {
            "command": "PROC P1 arrival=0 burst=5",
            "label": "Define a process",
            "description": "Arrival is when it becomes ready. Burst is how much CPU it needs.",
            "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "command": "ready queue",
            "label": "Waiting line",
            "description": "Arrived processes wait here for the CPU.",
            "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "command": "Gantt",
            "label": "Timeline",
            "description": "One colored block per tick of CPU time.",
            "trySnippet": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
          },
          {
            "command": "avg waiting",
            "label": "The metric",
            "description": "Average of completion minus arrival minus burst.",
            "trySnippet": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
          },
          {
            "command": "quantum = 2",
            "label": "Time slice",
            "description": "The running process is preempted when its quantum expires.",
            "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          }
        ],
        "examples": [
          {
            "id": "three-jobs",
            "title": "3-Process Time Slicing",
            "description": "Three arrivals share the CPU two ticks at a time.",
            "code": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "id": "staggered",
            "title": "Staggered Arrival Burst",
            "description": "Arrivals keep joining the ready queue while a job runs.",
            "code": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
          },
          {
            "id": "short-first",
            "title": "Short-Job Priority Advantage",
            "description": "Compare round-robin fairness with SJF average waiting time.",
            "code": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
          },
          {
            "id": "starvation",
            "title": "Starvation vs. Fairness Demo",
            "description": "A long job can be starved by short arrivals under SJF, but round-robin shares the CPU.",
            "code": "PROC P1 arrival=0 burst=10\nPROC P2 arrival=1 burst=1\nPROC P3 arrival=2 burst=1\nPROC P4 arrival=3 burst=1"
          }
        ]
      },
      {
        "id": "sjf",
        "name": "Shortest Job First (SJF)",
        "badge": "Optimal wait",
        "summary": "When the CPU is free, the ready process with the smallest remaining burst runs next.",
        "dsaTakeaway": "SJF minimizes average waiting time when bursts are known, but long jobs can starve.",
        "cheatSheet": [
          {
            "command": "PROC P1 arrival=0 burst=5",
            "label": "Define a process",
            "description": "Arrival is when it becomes ready. Burst is how much CPU it needs.",
            "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "command": "ready queue",
            "label": "Waiting line",
            "description": "Arrived processes wait here for the CPU.",
            "trySnippet": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "command": "Gantt",
            "label": "Timeline",
            "description": "One colored block per tick of CPU time.",
            "trySnippet": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
          },
          {
            "command": "avg waiting",
            "label": "The metric",
            "description": "Average of completion minus arrival minus burst.",
            "trySnippet": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
          },
          {
            "command": "shortest remaining",
            "label": "Dispatch rule",
            "description": "No quantum. The chosen job runs to completion.",
            "trySnippet": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
          }
        ],
        "examples": [
          {
            "id": "three-jobs",
            "title": "3-Process Time Slicing",
            "description": "Three arrivals share the CPU two ticks at a time.",
            "code": "PROC P1 arrival=0 burst=5\nPROC P2 arrival=1 burst=3\nPROC P3 arrival=2 burst=2"
          },
          {
            "id": "staggered",
            "title": "Staggered Arrival Burst",
            "description": "Arrivals keep joining the ready queue while a job runs.",
            "code": "PROC P1 arrival=0 burst=4\nPROC P2 arrival=2 burst=2\nPROC P3 arrival=4 burst=1\nPROC P4 arrival=6 burst=3"
          },
          {
            "id": "short-first",
            "title": "Short-Job Priority Advantage",
            "description": "Compare round-robin fairness with SJF average waiting time.",
            "code": "PROC P1 arrival=0 burst=8\nPROC P2 arrival=0 burst=2\nPROC P3 arrival=0 burst=1"
          },
          {
            "id": "starvation",
            "title": "Starvation vs. Fairness Demo",
            "description": "A long job can be starved by short arrivals under SJF, but round-robin shares the CPU.",
            "code": "PROC P1 arrival=0 burst=10\nPROC P2 arrival=1 burst=1\nPROC P3 arrival=2 burst=1\nPROC P4 arrival=3 burst=1"
          }
        ]
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "hashring",
    "name": "Consistent Hash Ring",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Distributed Sharding & Ring Topology",
    "summary": "A consistent hash ring places servers and keys on a 360-degree circle. Each key walks clockwise to the first server, so adding or removing one server moves only the keys near it.",
    "dsaTakeaway": "Consistent hashing minimizes reshuffling when membership changes. The ring is a sorted map plus a successor query, and virtual nodes usually smooth out the load.",
    "cheatSheet": [
      {
        "command": "ADD_NODE \"Server-A\"",
        "label": "Add a server",
        "description": "Hash the server name onto the ring.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\""
      },
      {
        "command": "PUT_KEY \"user:42\"",
        "label": "Place a key",
        "description": "Hash the key and assign it clockwise.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\""
      },
      {
        "command": "REMOVE_NODE \"Server-B\"",
        "label": "Remove a server",
        "description": "Only that server’s keys migrate.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\"\nREMOVE_NODE \"Server-B\""
      },
      {
        "command": "clockwise",
        "label": "Successor lookup",
        "description": "Walk from the key angle to the next server angle, wrapping at 360.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\""
      },
      {
        "command": "migration",
        "label": "Minimal movement",
        "description": "Membership changes show which keys moved.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\"\nREMOVE_NODE \"Server-B\""
      },
      {
        "command": "load",
        "label": "Distribution",
        "description": "Uneven angles create uneven server load.",
        "trySnippet": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"hot:1\"\nPUT_KEY \"hot:2\"\nPUT_KEY \"hot:3\"\nPUT_KEY \"hot:4\"\nPUT_KEY \"hot:5\""
      }
    ],
    "examples": [
      {
        "id": "three-servers",
        "title": "3-Server Key Distribution",
        "description": "Three servers and three keys land on the ring.",
        "code": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\""
      },
      {
        "id": "crash",
        "title": "Node Crash & Minimal Key Migration",
        "description": "Removing Server-B moves only its keys to the next clockwise server.",
        "code": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\"\nREMOVE_NODE \"Server-B\""
      },
      {
        "id": "scale",
        "title": "Scaling Up (ADD_NODE)",
        "description": "A fourth server takes a slice from its neighbors.",
        "code": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nPUT_KEY \"user:42\"\nPUT_KEY \"cart:9\"\nPUT_KEY \"session:7\"\nADD_NODE \"Server-C\""
      },
      {
        "id": "hotspot",
        "title": "Hotspot Skew Demo",
        "description": "Five related keys can pile onto one server when the angles cluster.",
        "code": "ADD_NODE \"Server-A\"\nADD_NODE \"Server-B\"\nADD_NODE \"Server-C\"\nPUT_KEY \"hot:1\"\nPUT_KEY \"hot:2\"\nPUT_KEY \"hot:3\"\nPUT_KEY \"hot:4\"\nPUT_KEY \"hot:5\""
      }
    ],
    "hasCustomEditor": false
  },
  {
    "id": "cuckoo",
    "name": "Cuckoo Hash Table",
    "category": "low-level",
    "difficulty": "intermediate",
    "dsaConceptTag": "Dual-Table Hashing & Eviction Cycles",
    "summary": "Cuckoo hashing gives O(1) lookup by allowing two possible homes per key. On a collision, the existing key is kicked to its alternate table, sometimes cascading.",
    "dsaTakeaway": "Two hash functions and eviction trade insertion complexity for constant-time lookup. Cycles are possible when the table is too full, so a rehash with new functions is the escape hatch.",
    "cheatSheet": [
      {
        "command": "INSERT \"cat\"",
        "label": "Insert",
        "description": "Place in T1, or kick the occupant to T2.",
        "trySnippet": "INSERT \"cat\"\nLOOKUP \"cat\""
      },
      {
        "command": "LOOKUP \"cat\"",
        "label": "Lookup",
        "description": "Check exactly two slots: h1 and h2.",
        "trySnippet": "INSERT \"cat\"\nLOOKUP \"cat\""
      },
      {
        "command": "DELETE \"cat\"",
        "label": "Delete",
        "description": "Remove from whichever table holds it.",
        "trySnippet": "INSERT \"cat\"\nDELETE \"cat\"\nLOOKUP \"cat\""
      },
      {
        "command": "h1 / h2",
        "label": "Two homes",
        "description": "Each key gets one slot in each table.",
        "trySnippet": "INSERT \"cat\"\nLOOKUP \"cat\""
      },
      {
        "command": "kick-out",
        "label": "Eviction",
        "description": "The old key moves to its other table.",
        "trySnippet": "INSERT \"k0\"\nINSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\""
      },
      {
        "command": "cycle",
        "label": "Rehash needed",
        "description": "A key revisits the same table and slot state.",
        "trySnippet": "INSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\"\nINSERT \"k9\"\nINSERT \"k10\"\nINSERT \"k11\"\nINSERT \"k12\"\nINSERT \"k13\"\nINSERT \"k14\""
      },
      {
        "command": "load factor",
        "label": "Occupancy",
        "description": "Higher load makes cycles more likely.",
        "trySnippet": "INSERT \"k0\"\nINSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\"\nINSERT \"k9\"\nINSERT \"k10\"\nINSERT \"k11\"\nINSERT \"k12\"\nINSERT \"k13\""
      }
    ],
    "examples": [
      {
        "id": "lookup",
        "title": "Collision-Free O(1) Lookup",
        "description": "Cat has one slot in each table, and lookup checks both.",
        "code": "INSERT \"cat\"\nLOOKUP \"cat\""
      },
      {
        "id": "single-kick",
        "title": "Single Cuckoo Kick-Out",
        "description": "The ninth insert collides in T1 and kicks its occupant to T2.",
        "code": "INSERT \"k0\"\nINSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\""
      },
      {
        "id": "multi-hop",
        "title": "Multi-Hop Eviction Chain",
        "description": "Kicks bounce between tables for several steps before the state repeats.",
        "code": "INSERT \"k0\"\nINSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\"\nINSERT \"k9\"\nINSERT \"k10\"\nINSERT \"k11\"\nINSERT \"k12\"\nINSERT \"k13\""
      },
      {
        "id": "cycle",
        "title": "Cycle Detection (Rehash Needed)",
        "description": "The eviction chain returns to a seen state, so the table is restored and flagged.",
        "code": "INSERT \"k1\"\nINSERT \"k2\"\nINSERT \"k3\"\nINSERT \"k4\"\nINSERT \"k5\"\nINSERT \"k6\"\nINSERT \"k7\"\nINSERT \"k8\"\nINSERT \"k9\"\nINSERT \"k10\"\nINSERT \"k11\"\nINSERT \"k12\"\nINSERT \"k13\"\nINSERT \"k14\""
      }
    ],
    "hasCustomEditor": false
  }
];
