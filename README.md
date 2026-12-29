# subnetscope

Browser tool for playing with IPv4/CIDR blocks, splitting subnets and logging rough hop delays.

## Demo
https://arkdyl.github.io/subnetscope

## What it does
- Calculates network, broadcast, mask, host range and binary view from a CIDR input.
- Splits a block into 2, 4 or 8 smaller subnets and lets you copy a quick summary.
- Tracks route hops (RTT and packet loss) with a rough total and combined loss estimate.
- Saves hops locally in the browser (`localStorage`) and supports JSON export/import (`schema.json`).

## Run locally
Open `index.html` in your browser. There are no build steps or dependencies you have to install.

## Screenshots
![CIDR calculator and subnet splitter](screenshots/calc-subnets.png)
![Route hops and summary](screenshots/route-hops.png)

## Notes
It is a lightweight study/utility tool, not a live traceroute or production network monitor.

## "I don't understand anything... could you explain?" Plain english
Every device on a network has an IP address, and networks are often split into smaller groups called subnets, just so that traffic stays organized. `subnetscope` lets you type in a network address (like `192.168.1.10/24`) to see its boundaries, divide it into smaller pieces, and jot down how much delay or packet loss happens along the way between routers.

# License
MIT