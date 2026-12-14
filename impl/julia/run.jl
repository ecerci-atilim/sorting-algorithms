# Julia runner for the sortlab contract (see README.md).
#
# usage: julia run.jl <algorithm-id> <input-file> <warmups> <repeats>
#        julia run.jl --batch <jobs-file>
#
# Batch mode runs every job of a tab-separated jobs file in this one process:
# each line holds algorithm-id, input file, warmups, repeats, output file, and
# each output file receives what stdout would hold, or "error: <message>".
#
# Julia compiles a sort on its first call; the contract's warm-up runs absorb that.

for file in sort(readdir(joinpath(@__DIR__, "sorts")))
    endswith(file, ".jl") && include(joinpath(@__DIR__, "sorts", file))
end

# Add a new algorithm: sorts/<algorithm_id>.jl and a row here.
const ALGORITHMS = Dict{String,Function}(
    "bubble-sort" => bubble_sort!,
    "cocktail-shaker-sort" => cocktail_shaker_sort!,
    "gnome-sort" => gnome_sort!,
    "odd-even-sort" => odd_even_sort!,
    "selection-sort" => selection_sort!,
    "pancake-sort" => pancake_sort!,
    "cycle-sort" => cycle_sort!,
    "insertion-sort" => insertion_sort!,
    "binary-insertion-sort" => binary_insertion_sort!,
    "shell-sort" => shell_sort!,
    "comb-sort" => comb_sort!,
    "merge-sort" => merge_sort!,
    "merge-sort-bottom-up" => merge_sort_bottom_up!,
    "quick-sort-hoare" => quick_sort_hoare!,
    "quick-sort-lomuto" => quick_sort_lomuto!,
    "quick-sort-3way" => quick_sort_3way!,
    "intro-sort" => intro_sort!,
    "heap-sort" => heap_sort!,
    "counting-sort" => counting_sort!,
    "pigeonhole-sort" => pigeonhole_sort!,
    "radix-sort-lsd" => radix_sort_lsd!,
    "gravity-sort" => gravity_sort!,
    "builtin-sort" => builtin_sort!,
)

const USAGE = "usage: julia run.jl <algorithm-id> <input-file> <warmups> <repeats> | --batch <jobs-file>"

# Bad arguments or input: exit code 2 in single-run mode.
struct UsageError <: Exception
    msg::String
end
Base.showerror(io::IO, e::UsageError) = print(io, e.msg)

function parse_count(text::AbstractString, what::String)::Int
    k = tryparse(Int, text)
    (k === nothing || k < 0) && throw(UsageError("$what must be a non-negative number"))
    return k
end

function read_input(path::AbstractString)::Vector{Int64}
    text = try
        read(path, String)
    catch err
        reason = err isa SystemError ? Libc.strerror(err.errnum) : one_line(err)
        throw(UsageError("cannot open $path: $reason"))
    end
    fields = split(text)
    data = Vector{Int64}(undef, length(fields))
    for (i, field) in enumerate(fields)
        v = tryparse(Int64, field)
        v === nothing && throw(UsageError("not an integer: $field"))
        data[i] = v
    end
    return data
end

# Function barrier: compiled once per sort, so the timed call is a direct call.
function time_sort(sortfn::F, data::Vector{Int64}, warmups::Int, repeats::Int)::String where {F}
    a = similar(data)
    for _ in 1:warmups
        copyto!(a, data)
        sortfn(a)
    end
    copyto!(a, data)
    times = Vector{Int}(undef, repeats)
    for r in 1:repeats
        copyto!(a, data)
        t0 = time_ns()
        sortfn(a)
        t1 = time_ns()
        times[r] = Int(t1 - t0)
    end
    out = IOBuffer()
    join(out, times, ' ')
    write(out, '\n')
    join(out, a, ' ')
    write(out, '\n')
    return String(take!(out))
end

# One job under the contract; returns what goes to stdout.
function run_job(algo_id::AbstractString, input_file::AbstractString,
                 warmups::AbstractString, repeats::AbstractString)::String
    sortfn = get(ALGORITHMS, algo_id, nothing)
    sortfn === nothing && throw(UsageError("unknown algorithm: $algo_id"))
    w = parse_count(warmups, "warmups")
    r = parse_count(repeats, "repeats")
    data = read_input(input_file)
    return time_sort(sortfn, data, w, r)
end

one_line(err) = first(split(sprint(showerror, err), '\n'))

function run_batch(jobs_file::AbstractString)::Int
    lines = try
        readlines(jobs_file)
    catch err
        println(stderr, "cannot open $jobs_file: ", one_line(err))
        return 2
    end
    status = 0
    for line in lines
        fields = split(rstrip(line, '\r'), '\t')
        length(fields) == 1 && isempty(fields[1]) && continue
        if length(fields) != 5
            println(stderr, "skipped malformed job line: ", repr(line))
            status = 1
            continue
        end
        text = try
            run_job(fields[1], fields[2], fields[3], fields[4])
        catch err
            "error: " * one_line(err) * "\n"
        end
        try
            write(fields[5], text)
        catch err
            println(stderr, "cannot write $(fields[5]): ", one_line(err))
            status = 1
        end
    end
    return status
end

function main(args::Vector{String})::Int
    if length(args) == 2 && args[1] == "--batch"
        return run_batch(args[2])
    end
    if length(args) != 4
        println(stderr, USAGE)
        return 2
    end
    text = try
        run_job(args[1], args[2], args[3], args[4])
    catch err
        println(stderr, one_line(err))
        return err isa UsageError ? 2 : 1
    end
    print(stdout, text)
    return 0
end

exit(main(ARGS))
