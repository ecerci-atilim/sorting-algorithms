# LSD radix sort, base 10, on keys x - min (so negatives work), in 64-bit arithmetic.
function radix_sort_lsd!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    lo, hi = a[1], a[1]
    for i in 2:n
        lo = min(lo, a[i])
        hi = max(hi, a[i])
    end
    span = hi - lo
    out = zeros(Int64, n)
    count = zeros(Int, 10)
    exp = Int64(1)
    while span ÷ exp > 0
        fill!(count, 0)
        for i in 1:n
            count[(a[i]-lo)÷exp%10+1] += 1
        end
        for d in 2:10
            count[d] += count[d-1]
        end
        for i in n:-1:1
            d = (a[i] - lo) ÷ exp % 10 + 1
            out[count[d]] = a[i]
            count[d] -= 1
        end
        copyto!(a, out)
        exp *= 10
    end
    return a
end
