namespace UrbanStep.Application.Patterns.TemplateMethod.AdminCrud
{
    public abstract class AdminMutationTemplate<TContext, TResult>
    {
        public async Task<TResult> ExecuteTemplateAsync(TContext context, CancellationToken ct = default)
        {
            await ValidateAsync(context, ct);
            var result = await ApplyAsync(context, ct);
            await PersistAsync(context, result, ct);
            return result;
        }

        protected abstract Task ValidateAsync(TContext context, CancellationToken ct);

        protected abstract Task<TResult> ApplyAsync(TContext context, CancellationToken ct);

        protected abstract Task PersistAsync(TContext context, TResult result, CancellationToken ct);
    }
}
