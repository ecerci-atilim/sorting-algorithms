// C++ runner for the sortlab contract.
//
// usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>

#include <chrono>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <map>
#include <string>
#include <vector>

#include "sorts.hpp"

using Sort = void (*)(std::vector<std::int64_t>&);

static const std::map<std::string, Sort> ALGORITHMS = {
    {"bubble-sort", sortlab::bubble_sort},
    {"cocktail-shaker-sort", sortlab::cocktail_shaker_sort},
    {"gnome-sort", sortlab::gnome_sort},
    {"odd-even-sort", sortlab::odd_even_sort},
    {"selection-sort", sortlab::selection_sort},
    {"pancake-sort", sortlab::pancake_sort},
    {"cycle-sort", sortlab::cycle_sort},
    {"insertion-sort", sortlab::insertion_sort},
    {"binary-insertion-sort", sortlab::binary_insertion_sort},
    {"shell-sort", sortlab::shell_sort},
    {"comb-sort", sortlab::comb_sort},
    {"merge-sort", sortlab::merge_sort},
    {"merge-sort-bottom-up", sortlab::merge_sort_bottom_up},
    {"quick-sort-hoare", sortlab::quick_sort_hoare},
    {"quick-sort-lomuto", sortlab::quick_sort_lomuto},
    {"quick-sort-3way", sortlab::quick_sort_3way},
    {"intro-sort", sortlab::intro_sort},
    {"heap-sort", sortlab::heap_sort},
    {"counting-sort", sortlab::counting_sort},
    {"pigeonhole-sort", sortlab::pigeonhole_sort},
    {"radix-sort-lsd", sortlab::radix_sort_lsd},
    {"gravity-sort", sortlab::gravity_sort},
    {"builtin-sort", sortlab::builtin_sort},
};

int main(int argc, char** argv) {
    if (argc != 5) {
        std::cerr << "usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>\n";
        return 2;
    }
    auto it = ALGORITHMS.find(argv[1]);
    if (it == ALGORITHMS.end()) {
        std::cerr << "unknown algorithm: " << argv[1] << "\n";
        return 2;
    }
    Sort sort = it->second;
    int warmups = std::stoi(argv[3]);
    int repeats = std::stoi(argv[4]);

    std::ifstream in(argv[2]);
    if (!in) {
        std::cerr << "cannot open " << argv[2] << "\n";
        return 2;
    }
    std::vector<std::int64_t> data;
    for (std::int64_t v; in >> v;) data.push_back(v);

    for (int w = 0; w < warmups; w++) {
        std::vector<std::int64_t> a = data;
        sort(a);
    }

    std::vector<std::int64_t> a = data;
    std::vector<long long> times;
    for (int r = 0; r < repeats; r++) {
        a = data;
        auto start = std::chrono::steady_clock::now();
        sort(a);
        auto stop = std::chrono::steady_clock::now();
        times.push_back(std::chrono::duration_cast<std::chrono::nanoseconds>(stop - start).count());
    }

    std::ios::sync_with_stdio(false);
    for (size_t i = 0; i < times.size(); i++) std::cout << (i ? " " : "") << times[i];
    std::cout << '\n';
    for (size_t i = 0; i < a.size(); i++) std::cout << (i ? " " : "") << a[i];
    std::cout << '\n';
    return 0;
}
