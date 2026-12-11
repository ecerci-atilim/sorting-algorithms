//! Rust runner for the sortlab contract.
//!
//! usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>

mod sorts;

use std::env;
use std::fs;
use std::hint::black_box;
use std::io::{self, BufWriter, Write};
use std::process;
use std::time::Instant;

fn fail(message: &str) -> ! {
    eprintln!("{message}");
    process::exit(2);
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 5 {
        fail("usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>");
    }
    let sort =
        sorts::lookup(&args[1]).unwrap_or_else(|| fail(&format!("unknown algorithm: {}", args[1])));
    let warmups: usize = args[3]
        .parse()
        .unwrap_or_else(|_| fail("warmups must be a number"));
    let repeats: usize = args[4]
        .parse()
        .unwrap_or_else(|_| fail("repeats must be a number"));

    let text = fs::read_to_string(&args[2])
        .unwrap_or_else(|e| fail(&format!("cannot open {}: {e}", args[2])));
    let data: Vec<i64> = text
        .split_ascii_whitespace()
        .map(|t| {
            t.parse()
                .unwrap_or_else(|_| fail(&format!("not an integer: {t}")))
        })
        .collect();

    for _ in 0..warmups {
        let mut a = data.clone();
        sort(&mut a);
        black_box(&a);
    }

    let mut a = data.clone();
    let mut times = Vec::with_capacity(repeats);
    for _ in 0..repeats {
        a.copy_from_slice(&data);
        let start = Instant::now();
        sort(&mut a);
        times.push(start.elapsed().as_nanos());
    }

    let mut out = BufWriter::new(io::stdout().lock());
    let times: Vec<String> = times.iter().map(u128::to_string).collect();
    let values: Vec<String> = a.iter().map(i64::to_string).collect();
    writeln!(out, "{}", times.join(" ")).unwrap();
    writeln!(out, "{}", values.join(" ")).unwrap();
}
