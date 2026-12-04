D MAP — SERVE THE NEIGHBOURHOOD
===============================

An educational Data Structures & Algorithms (DSA) puzzle game demonstrating
a Priority Queue implemented with a Binary Min-Heap based on Euclidean distance.

FILES
-----
- index.html : Home Screen, How To Play, Neighbourhood Map, Service UI, Min-Heap panel
- style.css  : Pastel green cartoon-arcade styling (offline, zero external assets)
- script.js  : Binary MinHeap class, non-overlapping map generator, game rules
- README.txt : Project documentation

HOW TO LAUNCH
-------------
Option 1 (Direct):
  Double-click index.html to open it in Chrome, Opera GX, or Edge.

Option 2 (Local Server):
  cd DMap
  python -m http.server 8000
  Open http://localhost:8000 in your browser.

HOW TO PLAY
-----------
1. Click PLAY GAME and enter the number of residents (3-10).
2. Choose a service: Electricity, Food, or Water.
3. Click the nearest unserved house on the map (root of the Min-Heap).
4. Serve all houses in ascending distance order to win!
5. Selecting a house out of order triggers Game Over.
