# Moves a[i] down the max-heap a[1:n] until both children are not larger.
# 1-based heap: the children of node i are 2i and 2i+1.
function heap_sift_down!(a::Vector{Int64}, i::Int, n::Int)
    while true
        child = 2i
        if child > n
            return a
        end
        if child + 1 <= n && a[child+1] > a[child]
            child += 1
        end
        if a[child] <= a[i]
            return a
        end
        a[i], a[child] = a[child], a[i]
        i = child
    end
end

# Heap sort: Floyd heap construction, then repeated root extraction.
function heap_sort!(a::Vector{Int64})
    n = length(a)
    for i in n÷2:-1:1
        heap_sift_down!(a, i, n)
    end
    for e in n:-1:2
        a[1], a[e] = a[e], a[1]
        heap_sift_down!(a, 1, e - 1)
    end
    return a
end
