# Counting sort: stable counting over the value range [min, max].
function counting_sort!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    lo, hi = a[1], a[1]
    for i in 2:n
        lo = min(lo, a[i])
        hi = max(hi, a[i])
    end
    count = zeros(Int, hi - lo + 1) # count[v - lo + 1] counts value v
    for i in 1:n
        count[a[i]-lo+1] += 1
    end
    for v in 2:length(count)
        count[v] += count[v-1] # last position of value v
    end
    out = zeros(Int64, n)
    for i in n:-1:1
        d = a[i] - lo + 1
        out[count[d]] = a[i]
        count[d] -= 1
    end
    copyto!(a, out)
    return a
end
