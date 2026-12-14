# Ranges this size or smaller are left for the final insertion sort.
const INTRO_SMALL = 16

# heap-sort's sift-down on the max-heap of n nodes whose 1-based node k is
# a[base+k]; the children of node i are 2i and 2i+1.
function intro_sift_down!(a::Vector{Int64}, base::Int, i::Int, n::Int)
    while true
        child = 2i
        if child > n
            return a
        end
        if child + 1 <= n && a[base+child+1] > a[base+child]
            child += 1
        end
        if a[base+child] <= a[base+i]
            return a
        end
        a[base+i], a[base+child] = a[base+child], a[base+i]
        i = child
    end
end

# heap-sort on a[lo:hi]: the heap's node k is a[lo-1+k].
function intro_heap_sort!(a::Vector{Int64}, lo::Int, hi::Int)
    base = lo - 1
    n = hi - lo + 1
    for i in n÷2:-1:1
        intro_sift_down!(a, base, i, n)
    end
    for e in n:-1:2
        a[base+1], a[base+e] = a[base+e], a[base+1]
        intro_sift_down!(a, base, 1, e - 1)
    end
    return a
end

# Hoare partition of a[lo:hi] around the value pivot, as in quick-sort-hoare.
function intro_partition!(a::Vector{Int64}, lo::Int, hi::Int, pivot::Int64)
    i, j = lo - 1, hi + 1
    while true
        i += 1
        while a[i] < pivot
            i += 1
        end
        j -= 1
        while a[j] > pivot
            j -= 1
        end
        if i >= j
            return j
        end
        a[i], a[j] = a[j], a[i]
    end
end

# Quick sort with a median-of-three pivot on a[lo:hi] (inclusive) until the
# depth budget runs out, then heap sort; recurses into the smaller part only.
function intro_loop!(a::Vector{Int64}, lo::Int, hi::Int, depth::Int)
    while hi - lo + 1 > INTRO_SMALL
        if depth == 0
            intro_heap_sort!(a, lo, hi)
            return a
        end
        depth -= 1
        mid = lo + (hi - lo) ÷ 2
        x, y, z = a[lo], a[mid], a[hi]
        pivot = x < y ? (y < z ? y : (x < z ? z : x)) : (x < z ? x : (y < z ? z : y))
        p = intro_partition!(a, lo, hi, pivot)
        if p - lo < hi - p
            intro_loop!(a, lo, p, depth)
            lo = p + 1
        else
            intro_loop!(a, p + 1, hi, depth)
            hi = p
        end
    end
    return a
end

# Intro sort: depth limit 2 * floor(log2 n), then one insertion sort pass.
function intro_sort!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    lg, m = 0, n
    while m > 1
        m ÷= 2
        lg += 1
    end
    intro_loop!(a, 1, n, 2 * lg)
    # The final pass is insertion-sort over the whole array.
    for i in 2:n
        key = a[i]
        j = i - 1
        while j >= 1 && a[j] > key
            a[j+1] = a[j]
            j -= 1
        end
        a[j+1] = key
    end
    return a
end
